// Module: Data & Analytics — analytics/data-dashboard
import { Router, type Request, type Response } from 'express';
import type { ApiResponse } from '@vietcraft/shared';

export const analyticsRouter = Router();

const notImplemented = (endpoint: string) => (_req: Request, res: Response<ApiResponse<never>>) => {
  res.status(501).json({
    success: false,
    error: {
      code: 'NOT_IMPLEMENTED',
      message: `${endpoint} is scaffolded for branch analytics/data-dashboard.`,
    },
  });
};

analyticsRouter.get('/overview', notImplemented('GET /api/v1/analytics/overview'));
analyticsRouter.get('/world-map', notImplemented('GET /api/v1/analytics/world-map'));
analyticsRouter.get('/cart-abandonment', notImplemented('GET /api/v1/analytics/cart-abandonment'));
analyticsRouter.get('/customs-sla', notImplemented('GET /api/v1/analytics/customs-sla'));
analyticsRouter.get('/time-series', notImplemented('GET /api/v1/analytics/time-series'));
analyticsRouter.get('/marketing-attribution', notImplemented('GET /api/v1/analytics/marketing-attribution'));
analyticsRouter.get('/security', notImplemented('GET /api/v1/analytics/security'));
analyticsRouter.get('/drilldown', notImplemented('GET /api/v1/analytics/drilldown'));
