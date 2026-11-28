import knowledge from '../../shared/concierge.json';

/**
 * Static-host fallback for GitHub Pages, which cannot run server.mjs.
 * This uses only the same verified knowledge source as the server — it is
 * labelled "quick answers" in the UI and never pretends to be live AI.
 */
export function localAnswer(question: string): string {
  const text = ` ${question.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ')} `;
  let best: (typeof knowledge.intents)[number] | null = null;
  let bestScore = 0;
  for (const intent of knowledge.intents) {
    let score = 0;
    for (const keyword of intent.keywords) {
      if (text.includes(keyword)) score += keyword.includes(' ') ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }
  return best && bestScore > 0 ? best.answer : knowledge.unknownAnswer;
}
