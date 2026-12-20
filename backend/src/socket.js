import jwt from 'jsonwebtoken';
import { getTenantInfo } from './core/tenantManager.js';

let io;
// Per-tenant online presence: clientId -> Map<userId, openConnectionCount>
const onlineByTenant = new Map();

function getTenantOnlineMap(clientId) {
  let map = onlineByTenant.get(clientId);
  if (!map) {
    map = new Map();
    onlineByTenant.set(clientId, map);
  }
  return map;
}

export function initSocket(server) {
  io = server;

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('unauthorized'));

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const { id, clientId, branchId } = payload || {};
      if (!id || !clientId || !branchId) return next(new Error('unauthorized'));

      const tenant = await getTenantInfo(clientId);
      if (!tenant) return next(new Error('unauthorized'));

      socket.userId = id;
      socket.clientId = tenant.client_id;
      socket.branchId = branchId;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const { userId: id, clientId, branchId } = socket;

    // Join tenant-scoped rooms only
    socket.join(`tenant:${clientId}`);
    socket.join(`tenant:${clientId}:branch:${branchId}`);
    socket.join(`tenant:${clientId}:user:${id}`);

    const online = getTenantOnlineMap(clientId);
    online.set(id, (online.get(id) || 0) + 1);
    io.to(`tenant:${clientId}`).emit('presence:list', [...online.keys()]);

    // Typing indicator scoped within the same tenant
    socket.on('chat:typing', ({ to }) => {
      if (!to) return;
      io.to(`tenant:${clientId}:user:${to}`).emit('chat:typing', { from: id });
    });

    socket.on('disconnect', () => {
      const left = (online.get(id) || 1) - 1;
      if (left <= 0) online.delete(id);
      else online.set(id, left);
      if (online.size === 0) onlineByTenant.delete(clientId);
      io.to(`tenant:${clientId}`).emit('presence:list', [...online.keys()]);
    });
  });
}

export const emitToUser = (clientId, userId, event, payload) => {
  if (!io || !clientId || !userId) return;
  io.to(`tenant:${clientId}:user:${userId}`).emit(event, payload);
};

export const emitToTenant = (clientId, event, payload) => {
  if (!io || !clientId) return;
  io.to(`tenant:${clientId}`).emit(event, payload);
};

export const emitToBranch = (clientId, branchId, event, payload) => {
  if (!io || !clientId || !branchId) return;
  io.to(`tenant:${clientId}:branch:${branchId}`).emit(event, payload);
};
