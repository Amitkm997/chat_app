import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { Message } from './models/Message.js';
import { convoId } from './utils/id.js';

const online = new Map(); // userId -> socketId

export const initSockets = (httpServer, corsOrigin) => {
  const io = new Server(httpServer, { cors: { origin: corsOrigin, methods: ['GET','POST'] } });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    try {
      const user = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = user;
      next();
    } catch (e) {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const { id: userId } = socket.user;
    online.set(userId, socket.id);
    io.emit('presence:update', Array.from(online.keys()));

    socket.on('typing:start', ({ to }) => {
      const sid = online.get(to);
      if (sid) io.to(sid).emit('typing:start', { from: userId });
    });

    socket.on('typing:stop', ({ to }) => {
      const sid = online.get(to);
      if (sid) io.to(sid).emit('typing:stop', { from: userId });
    });

    socket.on('message:send', async ({ to, text, clientId }) => {
      const cid = convoId(userId, to);
      const doc = await Message.create({ conversationId: cid, from: userId, to, text, status: 'sent', clientId });
      const payload = toJSON(doc);
      // send to sender (might upgrade status to delivered if recipient online)
      socket.emit('message:new', { ...payload, status: online.has(to) ? 'delivered' : 'sent' });
      // send to recipient
      const sid = online.get(to);
      if (sid) io.to(sid).emit('message:new', payload);
    });

    socket.on('message:read', async ({ messageIds, from }) => {
      await Message.updateMany({ _id: { $in: messageIds }, to: userId }, { $set: { status: 'read' } });
      const sid = online.get(from);
      if (sid) io.to(sid).emit('message:read', { messageIds });
    });

    socket.on('disconnect', () => {
      online.delete(userId);
      io.emit('presence:update', Array.from(online.keys()));
    });
  });

  return io;
};

function toJSON(doc){
  return {
    id: doc._id.toString(),
    conversationId: doc.conversationId,
    from: doc.from.toString(),
    to: doc.to.toString(),
    text: doc.text,
    status: doc.status,
    clientId: doc.clientId || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}
