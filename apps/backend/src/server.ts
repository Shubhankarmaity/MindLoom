import app from './app';
import { config } from './config';
import { connectDatabase, disconnectDatabase } from './database';
import { seedStudentMentalHealthAssessment } from './database/seeds/studentMentalHealth.seed';
import { logger } from './shared';

async function startServer() {
  // Connect to MongoDB
  await connectDatabase();

  // Ensure Student Mental Health Assessment is available
  await seedStudentMentalHealthAssessment().catch((err) => {
    logger.warn('Auto-seed for Student Mental Health Assessment skipped:', err);
  });

  // Start HTTP server
  const server = app.listen(config.port, () => {
    logger.info(`🚀 ${config.appName} backend running on port ${config.port}`);
    logger.info(`   Environment: ${config.nodeEnv}`);
    logger.info(`   Health check: http://localhost:${config.port}/health`);
  });

  // ──── Graceful Shutdown ────
  const shutdown = async (signal: string) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      logger.info('Server closed.');
      process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason);
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
  });
}

startServer();
