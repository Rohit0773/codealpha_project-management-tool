const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const initSockets = (server) => {
  const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('No token'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (e) { next(new Error('Auth failed')); }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
    socket.on('joinProject', (projectId) => {
      socket.join(`project:${projectId}`);
    });
    socket.on('leaveProject', (projectId) => {
      socket.leave(`project:${projectId}`);
    });
    socket.on('disconnect', () => {});
  });

  return io;
};

const broadcast = (io, room, event, payload) => {
  if (io) io.to(room).emit(event, payload);
};

module.exports = { initSockets, broadcast };