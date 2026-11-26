import path from 'path';

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  host: process.env.HOST || '0.0.0.0',
  isProduction: process.env.NODE_ENV === 'production',
  operatorPin: process.env.OPERATOR_PIN || '1234',
  dbPath: process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'wordwall.db'),
  backupDir: process.env.BACKUP_DIR || path.resolve(process.cwd(), 'backups'),
  maxNameLength: 24,
  minNameLength: 1,
  defaultWallState: {
    isPaused: false,
    maxDisplayDensity: 150,
    animationDurationMs: 2500,
  }
};
