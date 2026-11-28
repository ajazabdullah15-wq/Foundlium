require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const { createApp } = require('./app');
const { connectDB } = require('./config/db');
const { registerSocketHandlers } = require('./sockets/socketHandler');
const { seedDemoData } = require('./seed');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDB();

  if (process.env.SEED_DEMO_DATA === 'true') {
    await seedDemoData();
  }

  const app = createApp();
  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || '*',
      methods: ['GET', 'POST']
    }
  });

  app.set('io', io);
  registerSocketHandlers(io);

  httpServer.listen(PORT, () => {
    console.log(`Foundlium server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Foundlium server:', err);
  process.exit(1);
});
