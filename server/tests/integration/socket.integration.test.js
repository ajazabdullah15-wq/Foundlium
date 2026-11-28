const http = require('http');
const { Server } = require('socket.io');
const { io: Client } = require('socket.io-client');
const { createApp } = require('../../src/app');
const { registerSocketHandlers } = require('../../src/sockets/socketHandler');

function waitForConnect(socket) {
  if (socket.connected) return Promise.resolve();
  return new Promise((resolve) => socket.once('connect', resolve));
}

describe('WebSockets Real-Time Communication (Integration Test)', () => {
  let httpServer;
  let ioServer;
  let port;

  beforeAll((done) => {
    const app = createApp();
    httpServer = http.createServer(app);
    ioServer = new Server(httpServer);
    registerSocketHandlers(ioServer);
    httpServer.listen(0, () => {
      port = httpServer.address().port;
      done();
    });
  });

  afterAll((done) => {
    ioServer.close(() => done());
  });

  test('broadcasts live community chat messages between two connected clients', async () => {
    const clientA = Client(`http://localhost:${port}`);
    const clientB = Client(`http://localhost:${port}`);

    await Promise.all([waitForConnect(clientA), waitForConnect(clientB)]);

    const received = new Promise((resolve) => {
      clientB.once('chat:message', resolve);
    });

    clientA.emit('chat:message', {
      sender: 'Abdullah',
      text: 'Has anyone seen a blue backpack near Library?'
    });

    const msg = await received;
    expect(msg.sender).toBe('Abdullah');
    expect(msg.text).toBe('Has anyone seen a blue backpack near Library?');

    clientA.disconnect();
    clientB.disconnect();
  });
});
