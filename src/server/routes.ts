import { Hono } from 'hono';
import { insertMessage, getRandomMessage } from './db';
import { containsBlockedContent } from './moderation';

const app = new Hono();

// In-memory rate limit: IP → last send timestamp
const rateLimitMap = new Map<string, number>();
const RATE_LIMIT_MS = 5 * 60 * 1000; // 5 minutes

app.post('/api/messages', async (c) => {
  const ip =
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    c.req.header('x-real-ip') ||
    'unknown';

  // Rate limit
  const lastSend = rateLimitMap.get(ip);
  if (lastSend && Date.now() - lastSend < RATE_LIMIT_MS) {
    return c.json({ error: 'Too many messages. Please wait.' }, 429);
  }

  const body = await c.req.json<{ text?: string }>().catch(() => ({} as { text?: string }));
  const text = body.text?.trim();

  if (!text || text.length < 5 || text.length > 500) {
    return c.json({ error: 'Message must be 5-500 characters.' }, 422);
  }

  if (containsBlockedContent(text)) {
    return c.json({ error: 'Message contains inappropriate content.' }, 422);
  }

  insertMessage(text);
  rateLimitMap.set(ip, Date.now());

  return c.json({ ok: true }, 201);
});

app.get('/api/messages/random', (c) => {
  const msg = getRandomMessage();
  if (!msg) {
    return c.body(null, 204);
  }
  return c.json({ text: msg.text });
});

export default app;
