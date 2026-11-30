import app from './app.js';
import { config } from './config/environment.js';
import { startEmailWorker, stopEmailWorker } from './services/emailWorker.js';

// ─── Start Local Server ───────────────────────────────────
const PORT = config.port || 5000;

const server = app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║     🚀 Hawassa MESOB Backend Server Started          ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  console.log(`📍 Server running on: http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${config.nodeEnv}`);
  console.log(`🔗 Frontend URL: ${config.frontendUrl}`);
  console.log(`📊 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`\n✅ Server is ready to accept requests\n`);

  // Start asynchronous email outbox background worker
  startEmailWorker();
});

server.on('error', (err) => {
  console.error('[SERVER] ❌ Server socket error:', err);
});

server.on('clientError', (err, socket) => {
  console.warn('[SERVER] ⚠️ Client connection error:', err.message);
  if (socket.writable) {
    socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
  }
});

// ─── Error Handlers ────────────────────────────────────────
process.on('unhandledRejection', (reason, promise) => {
  console.error('[SERVER] ⚠️ Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[SERVER] ❌ Uncaught Exception:', err);
});

process.on('exit', (code) => {
  console.log(`[SERVER] ℹ️ Process exit event triggered with code: ${code}`);
});

// ─── Graceful Shutdown ─────────────────────────────────────
process.on('SIGTERM', () => {
  console.log('\n⚠️  SIGTERM signal received: closing HTTP server');
  stopEmailWorker();
  server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  console.log('\n⚠️  SIGINT signal received: closing HTTP server');
  stopEmailWorker();
  server.close(() => process.exit(0));
});

process.on('SIGBREAK', () => {
  console.log('\n⚠️  SIGBREAK signal received: ignoring to keep server running');
});

process.on('SIGHUP', () => {
  console.log('\n⚠️  SIGHUP signal received: ignoring to keep server running');
});

export default app;
