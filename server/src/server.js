import { config } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import app from './app.js';

const startServer = async () => {
  try {
    // Attempt database connection
    await connectDB();

    const server = app.listen(config.PORT, () => {
      console.log(`====================================================`);
      console.log(`  EventEase AI Backend Server Running               `);
      console.log(`  Environment: ${config.NODE_ENV}                   `);
      console.log(`  Port:        ${config.PORT}                       `);
      console.log(`  URL:         http://localhost:${config.PORT}       `);
      console.log(`  Health:      http://localhost:${config.PORT}/api/health `);
      console.log(`====================================================`);
    });

    // Graceful Shutdown
    const gracefulShutdown = async (signal) => {
      console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        console.log('[Server] HTTP server closed.');
        try {
          await disconnectDB();
          console.log('[Server] Database connection closed.');
          process.exit(0);
        } catch (err) {
          console.error('[Server] Error during database shutdown:', err);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    console.error('[Server] Fatal startup error:', error.message);
    process.exit(1);
  }
};

startServer();
