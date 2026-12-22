// A stand-in for the Anthropic client, for tests and `npm run dev -- --mock`.
// It streams a canned reply and records the request it was given, so tests can
// check exactly what would have been sent to the Claude API. It costs nothing.
import Anthropic from '@anthropic-ai/sdk';

export function mockClient({ reply = 'That sounds really hard. Breathe out slowly, longer than the breath in.', stopReason = 'end_turn', fail = null, delayMs = 15 } = {}) {
  const calls = [];
  return {
    calls,
    beta: {
      messages: {
        stream(params, opts = {}) {
          calls.push({ params, opts });
          const listeners = { text: [] };
          let snapshot = '';
          const done = (async () => {
            if (fail === 'rate_limit') throw new Anthropic.RateLimitError(429, { type: 'error', error: { type: 'rate_limit_error', message: 'mock' } }, 'mock', new Headers());
            if (fail === 'auth') throw new Anthropic.AuthenticationError(401, { type: 'error', error: { type: 'authentication_error', message: 'mock' } }, 'mock', new Headers());
            if (fail === 'overloaded') throw new Anthropic.InternalServerError(529, { type: 'error', error: { type: 'overloaded_error', message: 'mock' } }, 'mock', new Headers());
            // An error event sent after the stream has started has no HTTP status.
            if (fail === 'midstream') throw new Anthropic.APIError(undefined, { type: 'error', error: { type: 'overloaded_error', message: 'mock' } }, 'mock', new Headers(), 'overloaded_error');
            const words = stopReason === 'refusal' && !reply ? [] : reply.split(/(?<= )/);
            for (const w of words) {
              if (opts.signal?.aborted) throw new Anthropic.APIUserAbortError();
              await new Promise((r) => setTimeout(r, delayMs));
              snapshot += w;
              for (const cb of listeners.text) cb(w, snapshot);
            }
            return { role: 'assistant', content: snapshot ? [{ type: 'text', text: snapshot }] : [], stop_reason: stopReason, usage: {} };
          })();
          return {
            on(ev, cb) { (listeners[ev] ||= []).push(cb); return this; },
            finalMessage: () => done,
          };
        },
      },
    },
  };
}
