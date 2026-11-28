const { sanitizeText } = require('../utils/validationUtils');

const recentChatMessages = [];
const MAX_HISTORY = 30;

function registerSocketHandlers(io) {
  let activeUsers = 0;

  io.on('connection', (socket) => {
    activeUsers += 1;
    io.emit('community:onlineCount', activeUsers);
    socket.emit('chat:history', recentChatMessages);

    socket.on('chat:message', (payload) => {
      if (!payload || typeof payload.text !== 'string') return;
      const text = sanitizeText(payload.text, 400);
      const sender = sanitizeText(payload.sender || 'Guest', 60);
      if (!text) return;

      const msg = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sender,
        text,
        createdAt: new Date().toISOString()
      };

      recentChatMessages.push(msg);
      if (recentChatMessages.length > MAX_HISTORY) {
        recentChatMessages.shift();
      }
      io.emit('chat:message', msg);
    });

    socket.on('disconnect', () => {
      activeUsers = Math.max(0, activeUsers - 1);
      io.emit('community:onlineCount', activeUsers);
    });
  });
}

module.exports = { registerSocketHandlers };
