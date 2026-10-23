// apps/server/src/api/health.ts
// Health check route. Returns 200 with basic runtime information.
// Used by docker-compose health checks, load balancers, and CI smoke tests.

import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'lets-celebrate',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    node: process.version,
  });
});

export { router as healthRouter };
