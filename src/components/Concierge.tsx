import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import knowledge from '../../shared/concierge.json';
import { localAnswer } from '../lib/conciergeLocal';
import { ArrowUpRight, CloseIcon } from './Icons';

type Role = 'user' | 'assistant';
type Message = {
  id: number;
  role: Role;
  content: string;
  error?: boolean;
  failedText?: string;
};

const WELCOME =
  'Welcome to Supertrix. What are you envisioning for your next event? I can help you explore our services and guide you towards making an enquiry.';
const STATIC_HOST = import.meta.env.VITE_STATIC_CHAT === 'true';
const API_BASE = (import.meta.env.VITE_CHAT_API_BASE || '').replace(/\/$/, '');
const LINK_PATTERN = /^\[([^\]]+)\]\((\/[^)\s]*)\)$/;
const SAFE_PATH = /^\/(?:|studio|services|work|gallery|contact)(?:[?#].*)?$/;

let nextId = 1;

function Reply({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const parts = text.split(/(\[[^\]]+\]\(\/[^)]+\))/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = LINK_PATTERN.exec(part);
        if (match && SAFE_PATH.test(match[2])) {
          return (
            <Link key={index} to={match[2]} className="concierge__inline-link" onClick={onNavigate}>
              {match[1]}
            </Link>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M5 6.5h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-6l-4 3v-3H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z" />
      <path d="M12 8.6v4.8M9.6 11h4.8" />
    </svg>
  );
}

export function Concierge() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [mode, setMode] = useState<'ai' | 'guided' | 'unknown'>('unknown');

  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
    launcher.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !panel.current) return;
      const focusable = Array.from(
        panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), textarea, a[href]'),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (!open || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const update = () => {
      const keyboard = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      document.documentElement.style.setProperty('--concierge-keyboard', `${Math.round(keyboard)}px`);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      document.documentElement.style.setProperty('--concierge-keyboard', '0px');
    };
  }, [open]);

  useEffect(() => {
    if (!open || !history.current) return;
    history.current.scrollTop = history.current.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => () => abort.current?.abort(), []);

  const send = useCallback(
    async (value: string, base: Message[]) => {
      const text = value.trim();
      if (!text || typing) return;
      const conversation = [...base, { id: nextId++, role: 'user' as Role, content: text }];
      setMessages(conversation);
      setInput('');
      setTyping(true);

      if (STATIC_HOST) {
        setMode('guided');
        setMessages((current) => [
          ...current,
          { id: nextId++, role: 'assistant', content: localAnswer(text) },
        ]);
        setTyping(false);
        return;
      }

      const controller = new AbortController();
      abort.current = controller;
      try {
        const response = await fetch(`${API_BASE}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: conversation.map(({ role, content }) => ({ role, content })),
          }),
          signal: controller.signal,
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'The concierge is temporarily unavailable.');
        setMode(data.mode === 'ai' ? 'ai' : 'guided');
        setMessages((current) => [
          ...current,
          { id: nextId++, role: 'assistant', content: String(data.reply || knowledge.unknownAnswer) },
        ]);
      } catch (error) {
        const message = error instanceof Error && error.name !== 'AbortError' ? error.message : '';
        setMessages((current) => [
          ...current,
          {
            id: nextId++,
            role: 'assistant',
            content: message
              ? `I couldn't complete that just now — ${message} You can try again or use the contact page.`
              : 'I couldn’t complete that just now. Please try again.',
            error: true,
            failedText: text,
          },
        ]);
      } finally {
        setTyping(false);
        abort.current = null;
      }
    },
    [typing],
  );

  const reset = () => {
    abort.current?.abort();
    setMessages([]);
    setTyping(false);
    setInput('');
    inputRef.current?.focus();
  };

  const status = mode === 'ai' ? 'Live assistant' : mode === 'guided' ? 'Quick answers from our site' : 'Here to help';
  const firstVisit = messages.length === 0 && !typing;

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className="concierge-launcher"
        aria-label="Chat with Supertrix"
        aria-expanded={open}
        aria-controls="concierge-panel"
        onClick={() => setOpen(true)}
      >
        <SparkIcon />
      </button>

      {open && (
        <div
          className="concierge-panel"
          id="concierge-panel"
          ref={panel}
          role="dialog"
          aria-label="Supertrix Concierge"
        >
          <header className="concierge__header">
            <img src="brand/favicon-32.png" alt="" className="concierge__mark" width="28" height="28" />
            <div className="concierge__identity">
              <p className="concierge__title">Supertrix Concierge</p>
              <p className="concierge__status">{status}</p>
            </div>
            <button
              type="button"
              className="concierge__close"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
            >
              <CloseIcon width="17" height="17" />
            </button>
          </header>

          <div className="concierge__history" ref={history} role="log" aria-live="polite" aria-relevant="additions text">
            <div className="concierge__message concierge__message--assistant">
              <p>{WELCOME}</p>
            </div>

            {firstVisit && (
              <div className="concierge__suggestions">
                <span className="concierge__suggestions-label">Ask me about</span>
                {knowledge.suggestions.map((suggestion) => (
                  <button
                    type="button"
                    className="concierge__suggestion"
                    key={suggestion}
                    onClick={() => void send(suggestion, messages)}
                  >
                    {suggestion}
                    <ArrowUpRight width="13" height="13" />
                  </button>
                ))}
              </div>
            )}

            {messages.map((message) => (
              <div
                className={`concierge__message concierge__message--${message.role}${message.error ? ' is-error' : ''}`}
                key={message.id}
              >
                <p>
                  <Reply text={message.content} onNavigate={() => setOpen(false)} />
                </p>
                {message.error && message.failedText && (
                  <button
                    type="button"
                    className="concierge__retry"
                    onClick={() => {
                      setMessages((current) => current.filter((item) => item.id !== message.id));
                      void send(message.failedText!, messages.slice(0, -1));
                    }}
                  >
                    Try again
                  </button>
                )}
              </div>
            ))}

            {typing && (
              <div className="concierge__message concierge__message--assistant" aria-label="Assistant is typing">
                <span className="concierge__typing" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            )}
          </div>

          <form
            className="concierge__composer"
            onSubmit={(event) => {
              event.preventDefault();
              void send(input, messages);
            }}
          >
            <label className="sr-only" htmlFor="concierge-input">
              Message the Supertrix concierge
            </label>
            <textarea
              id="concierge-input"
              ref={inputRef}
              rows={1}
              maxLength={2000}
              placeholder="Ask about our services…"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void send(input, messages);
                }
              }}
            />
            <button type="submit" className="concierge__send" aria-label="Send message" disabled={!input.trim() || typing}>
              <ArrowUpRight width="18" height="18" />
            </button>
          </form>
          <div className="concierge__foot">
            <span>{mode === 'guided' ? 'Answers from verified website content' : 'Answers grounded in Supertrix information'}</span>
            {messages.length > 0 && (
              <button type="button" className="concierge__clear" onClick={reset}>
                Clear conversation
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
