import { Router } from 'express';
import { prisma } from '../config/prisma.js';

const router = Router();

/**
 * GET /api/health
 */
router.get('/health', async (req, res) => {
  const startTime = Date.now();

  let dbStatus = 'connected';
  let dbError = null;

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    dbStatus = 'disconnected';
    dbError = error.message;
  }

  const responseTime = Date.now() - startTime;

  return res.status(dbStatus === 'connected' ? 200 : 503).json({
    success: dbStatus === 'connected',
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
    responseTime: `${responseTime}ms`,
    server: {
      status: 'running',
      environment: process.env.NODE_ENV || 'development',
      port: process.env.PORT || 5000,
    },
    database: {
      status: dbStatus,
      provider: 'PostgreSQL (via Prisma)',
      ...(dbError && { error: dbError }),
    },
  });
});

export default router;