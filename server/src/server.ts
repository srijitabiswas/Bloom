import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const PORT = process.env.PORT ?? 4000;

async function start(): Promise<void> {
  await connectDatabase(process.env.MONGODB_URI);

  app.listen(PORT, () => {
    console.log(`[server] Bloom API listening on http://localhost:${PORT}`);
  });
}

start();
