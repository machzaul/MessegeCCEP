import { Server as SocketServer, Socket } from 'socket.io';
import { ContributionService } from '../services/contribution.service';

export function setupSocketHandlers(io: SocketServer) {
  io.on('connection', (socket: Socket) => {
    const clientType = socket.handshake.query.clientType || 'unknown';
    console.log(`[Socket] Client connected: ${socket.id} (${clientType})`);

    // Emit initial wall status on connection
    const wallState = ContributionService.getWallState();
    socket.emit('wall:status', wallState);

    // Allow client to request full sync
    socket.on('wall:request_sync', () => {
      const contributions = ContributionService.getContributions({
        limit: 300,
        respectWatermark: true,
        activeOnly: true,
      });
      const currentWallState = ContributionService.getWallState();
      socket.emit('wall:sync', {
        wallState: currentWallState,
        contributions,
      });
    });

    socket.on('disconnect', (reason) => {
      console.log(`[Socket] Client disconnected: ${socket.id} (${reason})`);
    });
  });
}
