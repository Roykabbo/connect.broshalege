import 'dotenv/config';
import { createServer } from 'http';
import { app } from './app';
import { env } from './config';
import { prisma } from './shared/database/prisma';
import { fileStorage } from './shared/utils/file-storage';
import { initializeSocket } from './shared/socket/socket';
import { initWebPush } from './shared/utils/push-sender';
import { startEventReminderCron } from './shared/utils/event-reminders';

const server = createServer(app);

async function start() {
  try {
    // Verify database connection
    await prisma.$connect();
    console.log('Database connected');

    // Initialize upload directories
    await fileStorage.init();

    // Initialize Socket.io
    initializeSocket(server);

    // Initialize Web Push (only if VAPID keys are configured)
    if (env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) {
      initWebPush(
        env.VAPID_PUBLIC_KEY,
        env.VAPID_PRIVATE_KEY,
        env.VAPID_CONTACT_EMAIL ?? env.EMAIL_FROM
      );
      startEventReminderCron();
    } else {
      console.log('[WebPush] VAPID keys not configured — push notifications disabled');
    }

    server.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT} [${env.NODE_ENV}]`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
function shutdown() {
  console.log('Shutting down...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

  // Force exit after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

start();
