// Module: Backend & Security — backend/services-security
import { Router, type Request, type Response } from 'express';
import type { ApiResponse } from '@vietcraft/shared';

export const customsRouter = Router();

const notImplemented = (endpoint: string) => (_req: Request, res: Response<ApiResponse<never>>) => {
  res.status(501).json({
    success: false,
    error: {
      code: 'NOT_IMPLEMENTED',
      message: `${endpoint} is scaffolded for branch backend/services-security.`,
    },
  });
};

customsRouter.get('/fx/rates', notImplemented('GET /api/v1/customs/fx/rates'));
customsRouter.post('/shipping/estimate', notImplemented('POST /api/v1/customs/shipping/estimate'));
customsRouter.get('/documents/verify/:code', notImplemented('GET /api/v1/customs/documents/verify/:code'));
customsRouter.get('/documents/:id/pdf', notImplemented('GET /api/v1/customs/documents/:id/pdf'));
