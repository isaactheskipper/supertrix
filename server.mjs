/**
 * Supertrix Editorial app server.
 *
 * Development: Vite in middleware mode + the concierge API on one port.
 * Production: static files from dist + the same API.
 *
 * The AI key is read here only. It is never sent to the browser.
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

// Minimal .env support so configuration works without extra dependencies.
// .env is authoritative for this project, so a stale shell variable cannot
// silently override the configured provider credentials.
try {
  const envFile = await readFile(path.join(root, '.env'), 'utf8');
  for (const line of envFile.split('\n')) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (match) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
} catch {
  // No .env file — environment variables may still be supplied by the shell.
}

const production = process.argv.includes('--production');
const port = Number(process.env.PORT || (production ? 4173 : 5173));
const knowledge = JSON.parse(await readFile(path.join(root, 'shared', 'concierge.json'), 'utf8'));

let vite;
if (!production) {
  const { createServer } = await import('vite');
  vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom' });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, JSON.stringify(data));
}

async function readBody(req, limit = 16384) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) {
      const error = new Error('Request too large');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/* ---------- Rate limiting (in-memory, per process) ---------- */
const hits = new Map();
const WINDOW = 60_000;
const MAX_REQUESTS = 20;

function rateLimited(ip) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > WINDOW) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

/* ---------- Grounded, deterministic fallback ---------- */
function guidedAnswer(question) {
  const text = ` ${question.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ')} `;
  let best = null;
  let bestScore = 0;
  for (const intent of knowledge.intents) {
    let score = 0;
    for (const keyword of intent.keywords) {
      if (text.includes(` ${keyword} `) || text.includes(keyword)) score += keyword.includes(' ') ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }
  return bestScore > 0 ? best.answer : knowledge.unknownAnswer;
}

/* ---------- Live AI provider ---------- */
const providerChoice = (process.env.SUPERTRIX_AI_PROVIDER || '').toLowerCase();
const hasOpenAI = Boolean(process.env.OPENAI_API_KEY || process.env.SUPERTRIX_OPENAI_API_KEY);
const hasNvidia = Boolean(process.env.NVIDIA_API_KEY || process.env.SUPERTRIX_NVIDIA_API_KEY);
const provider = providerChoice || (hasOpenAI ? 'openai' : hasNvidia ? 'nvidia' : 'guided');
let aiDisabled = false; // a failed provider call disables live AI for this process

function providerConfig() {
  if (provider === 'openai') {
    return {
      key: process.env.OPENAI_API_KEY || process.env.SUPERTRIX_OPENAI_API_KEY,
      base: process.env.SUPERTRIX_AI_BASE_URL || 'https://api.openai.com/v1',
      model: process.env.SUPERTRIX_AI_MODEL || 'gpt-4o-mini',
    };
  }
  if (provider === 'nvidia') {
    return {
      key: process.env.NVIDIA_API_KEY || process.env.SUPERTRIX_NVIDIA_API_KEY,
      base: process.env.SUPERTRIX_AI_BASE_URL || 'https://integrate.api.nvidia.com/v1',
      model: process.env.SUPERTRIX_AI_MODEL || 'google/gemma-3-4b-it',
    };
  }
  return null;
}

function systemPrompt() {
  const routes = knowledge.routes.map((r) => `${r.label}: ${r.path}`).join('\n');
  return [
    'You are the Supertrix Events website concierge, a warm and professional guide for visitors.',
    'Answer using ONLY the verified company information below. Do not use outside knowledge.',
    'Never invent prices, quotations, availability, dates, clients, awards or statistics.',
    'Do not claim to have checked availability or made a booking.',
    'Be concise: usually two or three sentences. Ask a clarifying question when helpful.',
    `Always include one relevant internal link, written exactly as [label](/route), whenever the answer relates to a page below. Never invent a route. Valid routes:\n${routes}`,
    'If the answer is not in the information, say you do not have confirmed information and offer the contact page.',
    '',
    'VERIFIED COMPANY INFORMATION:',
    JSON.stringify({
      description: knowledge.description,
      services: knowledge.services,
      process: knowledge.process,
      about: knowledge.about,
      projects: knowledge.projects,
      contact: knowledge.contact,
    }),
  ].join('\n');
}

async function aiAnswer(messages) {
  const config = providerConfig();
  if (!config?.key || aiDisabled) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);
  const body = {
    model: config.model,
    temperature: 0.3,
    max_tokens: 320,
    messages: [{ role: 'system', content: systemPrompt() }, ...messages],
  };
  // Nemotron reasons by default; disabling thinking keeps answers visible and quick.
  if (provider === 'nvidia') body.chat_template_kwargs = { enable_thinking: false };
  try {
    const response = await fetch(`${config.base.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.key}` },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      aiDisabled = true;
      return null;
    }
    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      aiDisabled = true;
      return null;
    }
    return reply.slice(0, 2000);
  } catch {
    aiDisabled = true;
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) return null;
  const clean = [];
  for (const message of messages) {
    if (!message || (message.role !== 'user' && message.role !== 'assistant')) return null;
    if (typeof message.content !== 'string') return null;
    const content = message.content.replace(/[\u0000-\u001f]/g, ' ').trim();
    if (!content || content.length > 2000) return null;
    clean.push({ role: message.role, content });
  }
  return clean;
}

async function handleChat(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) return sendJson(res, 429, { error: 'Too many messages. Please wait a moment and try again.' });

  let payload;
  try {
    payload = JSON.parse(await readBody(req));
  } catch (error) {
    return sendJson(res, error.status || 400, { error: 'Invalid request.' });
  }
  const messages = validateMessages(payload.messages);
  if (!messages) return sendJson(res, 400, { error: 'Invalid conversation.' });

  const lastQuestion = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const reply = await aiAnswer(messages);
  if (reply) return sendJson(res, 200, { reply, mode: 'ai', degraded: false });
  return sendJson(res, 200, {
    reply: guidedAnswer(lastQuestion),
    mode: 'guided',
    degraded: provider !== 'guided',
  });
}

/* ---------- Static / Vite fallback ---------- */
async function serveStatic(req, res, pathname) {
  const dist = path.join(root, 'dist');
  let relative = decodeURIComponent(pathname);
  // Production builds use the /supertrix/ base path.
  if (relative === '/supertrix' || relative.startsWith('/supertrix/')) {
    relative = relative.slice('/supertrix'.length) || '/';
  }
  if (relative === '/' || relative.endsWith('/')) relative += 'index.html';
  const resolved = path.resolve(dist, `.${relative}`);
  if (!resolved.startsWith(dist + path.sep)) return send(res, 404, 'Not found', 'text/plain');
  try {
    const info = await stat(resolved);
    if (info.isFile()) {
      send(res, 200, await readFile(resolved), MIME[path.extname(resolved)] || 'application/octet-stream');
      return;
    }
  } catch {
    // fall through to SPA index
  }
  try {
    send(res, 200, await readFile(path.join(dist, 'index.html')), MIME['.html']);
  } catch {
    send(res, 404, 'Build not found. Run npm run build.', 'text/plain');
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/api/chat') {
    try {
      await handleChat(req, res);
    } catch (error) {
      sendJson(res, 500, { error: 'The concierge is temporarily unavailable. Please try again.' });
    }
    return;
  }
  if (vite) {
    vite.middlewares(req, res, async () => {
      try {
        const html = await vite.transformIndexHtml(url.pathname, await readFile(path.join(root, 'index.html'), 'utf8'));
        send(res, 200, html, MIME['.html']);
      } catch {
        send(res, 500, 'Server error', 'text/plain');
      }
    });
    return;
  }
  await serveStatic(req, res, url.pathname);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Supertrix Editorial (${production ? 'production' : 'development'}) on http://localhost:${port}`);
  console.log(`Concierge AI provider: ${provider}${provider === 'guided' ? ' (verified quick answers)' : ''}`);
});
