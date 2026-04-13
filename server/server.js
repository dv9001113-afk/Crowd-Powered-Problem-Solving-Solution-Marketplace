/**
 * CrowdSolvex — Server Entry Point
 *
 * Loads environment variables, connects to MongoDB,
 * and starts the Express HTTP server.
 */
require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// ─── Start Server ───────────────────────────────────────────
const startServer = async () => {
  // Connect to database
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`
  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   🚀  CrowdSolvex API Server                         ║
  ║   📡  Port:  ${PORT}                                   ║
  ║   🌍  Env:   ${process.env.NODE_ENV || 'development'}                          ║
  ║   ❤️   Status: Running                                ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝
    `);
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(() => {
      console.log('💤 Server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err.message);
    server.close(() => process.exit(1));
  });
};

startServer();
