import express from 'express';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { config } from './config';
import { getDatabase, closeDatabase } from './database/db';
import { createApiRouter } from './api/routes';
import { setupSocketHandlers } from './socket';

function getLocalIpAddresses(): string[] {
  const interfaces = os.networkInterfaces();
  const addresses: string[] = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  return addresses;
}

async function bootstrap() {
  console.log('--------------------------------------------------');
  console.log('🚀 Starting Interactive Word Wall 3D Server...');
  console.log(`📡 Offline Mode: READY`);
  console.log(`⏰ Time: ${new Date().toISOString()}`);
  console.log('--------------------------------------------------');

  // Initialize SQLite database
  getDatabase();
  console.log(`[DB] Database active at: ${config.dbPath}`);

  const app = express();
  const server = http.createServer(app);

  // Setup Socket.IO
  const io = new SocketServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  setupSocketHandlers(io);

  // Middlewares
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Serve static assets from public directory
  const publicDir = path.resolve(process.cwd(), 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  // Mount API
  app.use('/api', createApiRouter(io));

  // Serve Vite production build if exists
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    // SPA fallback for Express 5
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Start HTTP server
  server.listen(config.port, config.host, () => {
    console.log(`✅ Server listening on http://${config.host}:${config.port}`);
    console.log(`🖥️  Local Host (PC):`);
    console.log(`   - Input Station:            http://localhost:${config.port}/input`);
    console.log(`   - 3D Hero Word Wall:        http://localhost:${config.port}/wall`);
    console.log(`   - Operator Dashboard:       http://localhost:${config.port}/operator`);

    const localIps = getLocalIpAddresses();
    if (localIps.length > 0) {
      console.log('--------------------------------------------------');
      console.log('📱 Jaringan Lokal (Wi-Fi / LAN):');
      localIps.forEach((ip) => {
        console.log(`   👉 Input Page (HP Pengunjung):  http://${ip}:${config.port}/input`);
        console.log(`   📺 3D Word Wall (Display/TV):   http://${ip}:${config.port}/wall`);
        console.log(`   ⚙️  Operator Dashboard:         http://${ip}:${config.port}/operator`);
      });
    }
    console.log('--------------------------------------------------');
  });

  // Graceful shutdown
  const shutdown = () => {
    console.log('\n[Server] Shutting down gracefully...');
    server.close(() => {
      closeDatabase();
      console.log('[Server] Database and server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return { app, server, io };
}

// Start if not in test environment
if (process.env.NODE_ENV !== 'test') {
  bootstrap().catch((err) => {
    console.error('Fatal bootstrap error:', err);
    process.exit(1);
  });
}

export { bootstrap };
