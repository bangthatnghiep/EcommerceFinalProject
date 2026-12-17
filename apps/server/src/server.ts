import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(
      `[Server] VietCraft Global API running at http://localhost:${env.PORT} (env=${env.NODE_ENV}, payment=${env.PAYMENT_MODE})`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`[Server] Received ${signal}. Closing HTTP server and MongoDB connection...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[Server] Fatal startup failure:', err);
  process.exit(1);
});
