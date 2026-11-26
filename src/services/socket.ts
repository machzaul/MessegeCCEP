import { io, Socket } from 'socket.io-client';

let socketInstance: Socket | null = null;

export function getSocket(clientType = 'kiosk'): Socket {
  if (socketInstance) return socketInstance;

  // In offline local setup, connect to current host origin or default port
  const socketUrl = window.location.origin;

  socketInstance = io(socketUrl, {
    query: { clientType },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  socketInstance.on('connect', () => {
    console.log(`[Socket] Connected to server with ID: ${socketInstance?.id}`);
  });

  socketInstance.on('disconnect', (reason) => {
    console.warn(`[Socket] Disconnected: ${reason}`);
  });

  socketInstance.on('connect_error', (err) => {
    console.error(`[Socket] Connection error:`, err.message);
  });

  return socketInstance;
}
