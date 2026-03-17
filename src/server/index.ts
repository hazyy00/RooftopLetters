import { serve } from '@hono/node-server';
import app from './routes';
import { initDb, cleanupOldMessages } from './db';

initDb();

// Cleanup old messages every hour
setInterval(cleanupOldMessages, 60 * 60 * 1000);

console.log('Server running on http://localhost:3000');
serve({ fetch: app.fetch, port: 3000 });
