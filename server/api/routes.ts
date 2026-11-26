import { Router, Request, Response } from 'express';
import { Server as SocketServer } from 'socket.io';
import os from 'os';
import { config } from '../config';
import { ContributionService } from '../services/contribution.service';
import { BackupService } from '../services/backup.service';
import {
  createContributionSchema,
  operatorLoginSchema,
  moderateContributionSchema,
  toggleWordSchema,
} from '../validation';

export function createApiRouter(io: SocketServer): Router {
  const router = Router();

  // Middleware for simple operator PIN authorization check
  const requireOperatorAuth = (req: Request, res: Response, next: () => void) => {
    const authHeader = req.headers['x-operator-pin'] || req.query.pin;
    if (authHeader !== config.operatorPin) {
      return res.status(401).json({ error: 'Unauthorized. Invalid operator PIN.' });
    }
    next();
  };

  // 1. Health check
  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      offlineReady: true,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  // 1b. Network Info for QR code & multi-device local access
  router.get('/network-info', (req: Request, res: Response) => {
    const interfaces = os.networkInterfaces();
    const scoredAddresses: { ip: string; score: number }[] = [];

    for (const name of Object.keys(interfaces)) {
      const lowerName = name.toLowerCase();
      for (const iface of interfaces[name] || []) {
        if (iface.family === 'IPv4' && !iface.internal && iface.address !== '127.0.0.1' && !iface.address.startsWith('169.254.')) {
          let score = 10;
          // Windows Mobile Hotspot subnet (default 192.168.137.1)
          if (iface.address.startsWith('192.168.137.')) {
            score = 120;
          } else if (lowerName.includes('wi-fi') || lowerName.includes('wifi') || lowerName.includes('wlan') || lowerName.includes('hotspot')) {
            score = 100;
          } else if (lowerName.includes('ethernet') || lowerName.includes('lan') || lowerName.includes('local area connection')) {
            score = 80;
          } else if (
            lowerName.includes('vethernet') ||
            lowerName.includes('wsl') ||
            lowerName.includes('docker') ||
            lowerName.includes('virtual') ||
            lowerName.includes('vmware') ||
            iface.address.startsWith('192.168.56.')
          ) {
            score = 1;
          }
          scoredAddresses.push({ ip: iface.address, score });
        }
      }
    }

    scoredAddresses.sort((a, b) => b.score - a.score);
    const addresses = Array.from(new Set(scoredAddresses.map((s) => s.ip)));

    const hostHeader = req.headers.host || '';
    const clientPort = hostHeader.includes(':') ? hostHeader.split(':')[1] : (process.env.PORT || '5173');
    const primaryIp = addresses[0] || '127.0.0.1';

    res.json({
      localIps: addresses.length > 0 ? addresses : ['127.0.0.1'],
      primaryIp,
      port: clientPort,
      kioskUrl: `http://${primaryIp}:${clientPort}/`,
      wallUrl: `http://${primaryIp}:${clientPort}/wall`,
    });
  });

  // 2. Public config
  router.get('/config', (_req: Request, res: Response) => {
    const wallState = ContributionService.getWallState();
    res.json({
      projectName: 'Interactive Word Wall 3D',
      maxNameLength: config.maxNameLength,
      minNameLength: config.minNameLength,
      wallState,
    });
  });

  // 3. Words (50 predefined vocabulary)
  router.get('/words', (req: Request, res: Response) => {
    try {
      const all = req.query.all === 'true';
      const words = all ? ContributionService.getWords() : ContributionService.getActiveWords();
      res.json({ count: words.length, words });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 4. Create contribution (from Input Station)
  router.post('/contributions', (req: Request, res: Response) => {
    try {
      // Validate input schema
      const parseResult = createContributionSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          error: 'Validation failed',
          issues: parseResult.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
        });
      }

      // Check if wall is currently paused
      const wallState = ContributionService.getWallState();
      if (wallState.isPaused) {
        return res.status(403).json({
          error: 'Dinding interaktif saat ini sedang dijeda oleh operator. Silakan coba sesaat lagi.',
        });
      }

      // Persist locally in SQLite
      const { record, isDuplicate } = ContributionService.createContribution(parseResult.data);

      // Broadcast to Wall only if not duplicate
      if (!isDuplicate && record.moderation_status === 'approved') {
        io.emit('contribution:new', record);
      }

      res.status(isDuplicate ? 200 : 201).json({
        success: true,
        isDuplicate,
        contribution: record,
      });
    } catch (err: any) {
      console.error('[API] Error in POST /contributions:', err);
      res.status(500).json({ error: err.message || 'Terjadi kesalahan sistem.' });
    }
  });

  // 5. Get contributions for 3D Wall sync
  router.get('/contributions', (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 200;
      const sinceId = req.query.since_id ? parseInt(req.query.since_id as string, 10) : 0;
      const respectWatermark = req.query.respect_watermark !== 'false';
      const activeOnly = req.query.active_only !== 'false';

      const contributions = ContributionService.getContributions({
        limit,
        sinceId,
        respectWatermark,
        activeOnly,
      });

      const wallState = ContributionService.getWallState();

      res.json({
        count: contributions.length,
        wallState,
        contributions,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =================== OPERATOR ENDPOINTS ===================

  // Operator Login
  router.post('/operator/login', (req: Request, res: Response) => {
    const parseResult = operatorLoginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'PIN wajib diisi' });
    }

    if (parseResult.data.pin === config.operatorPin) {
      return res.json({ success: true, message: 'Autentikasi berhasil' });
    }

    return res.status(401).json({ error: 'PIN operator salah.' });
  });

  // Wall Pause
  router.post('/operator/pause', requireOperatorAuth, (_req: Request, res: Response) => {
    ContributionService.setWallPaused(true);
    io.emit('operator:pause', { paused: true, timestamp: new Date().toISOString() });
    res.json({ success: true, isPaused: true });
  });

  // Wall Resume
  router.post('/operator/resume', requireOperatorAuth, (_req: Request, res: Response) => {
    ContributionService.setWallPaused(false);
    io.emit('operator:resume', { paused: false, timestamp: new Date().toISOString() });
    res.json({ success: true, isPaused: false });
  });

  // Clear Wall visual composition (preserves SQLite data)
  router.post('/operator/clear-wall', requireOperatorAuth, (_req: Request, res: Response) => {
    const watermarkId = ContributionService.clearWallVisualComposition();
    io.emit('wall:clear', { watermarkId, timestamp: new Date().toISOString() });
    res.json({ success: true, watermarkId });
  });

  // Moderate contribution (hide/approve)
  router.post('/operator/moderate', requireOperatorAuth, (req: Request, res: Response) => {
    const parseResult = moderateContributionSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Data moderasi tidak valid' });
    }

    const updated = ContributionService.moderateContribution(parseResult.data.id, parseResult.data.status);
    if (!updated) {
      return res.status(404).json({ error: 'Kontribusi tidak ditemukan' });
    }

    io.emit('contribution:moderated', updated);
    res.json({ success: true, contribution: updated });
  });

  // Toggle word enabled/disabled
  router.post('/operator/words/:id/toggle', requireOperatorAuth, (req: Request, res: Response) => {
    const wordId = parseInt(req.params.id, 10);
    const parseResult = toggleWordSchema.safeParse({ id: wordId, enabled: req.body.enabled });
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Data toggle tidak valid' });
    }

    const updatedWord = ContributionService.toggleWordAvailability(parseResult.data.id, parseResult.data.enabled);
    res.json({ success: true, word: updatedWord });
  });

  // Export CSV
  router.get('/operator/export', requireOperatorAuth, (_req: Request, res: Response) => {
    const csvData = ContributionService.exportContributionsToCSV();
    const timestamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="wordwall-contributions-${timestamp}.csv"`);
    res.send(csvData);
  });

  // Operator Stats
  router.get('/operator/stats', requireOperatorAuth, (_req: Request, res: Response) => {
    const wallState = ContributionService.getWallState();
    res.json({
      wallState,
      systemUptime: Math.floor(process.uptime()),
      memoryUsage: process.memoryUsage(),
    });
  });

  // Operator Logs
  router.get('/operator/logs', requireOperatorAuth, (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 100;
    const logs = ContributionService.getAuditLogs(limit);
    res.json({ logs });
  });

  // Database Backups
  router.get('/operator/backups', requireOperatorAuth, (_req: Request, res: Response) => {
    const backups = BackupService.listBackups();
    res.json({ backups });
  });

  router.post('/operator/backups', requireOperatorAuth, async (_req: Request, res: Response) => {
    try {
      const result = await BackupService.createBackup();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post('/operator/restore', requireOperatorAuth, (req: Request, res: Response) => {
    const filename = req.body.filename;
    if (!filename) {
      return res.status(400).json({ error: 'Nama file backup diperlukan' });
    }
    const result = BackupService.restoreBackup(filename);
    io.emit('wall:sync');
    res.json(result);
  });

  return router;
}
