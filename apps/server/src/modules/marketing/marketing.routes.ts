// Module: Frontend & Marketing — frontend/storefront-marketing
import { Router, type Request, type Response } from 'express';
import type { ApiResponse } from '@vietcraft/shared';

export const marketingRouter = Router();

const notImplemented = (endpoint: string) => (_req: Request, res: Response<ApiResponse<never>>) => {
  res.status(501).json({
    success: false,
    error: {
      code: 'NOT_IMPLEMENTED',
      message: `${endpoint} is scaffolded for branch frontend/storefront-marketing.`,
    },
  });
};

marketingRouter.get('/campaigns/:slug', notImplemented('GET /api/v1/marketing/campaigns/:slug'));
marketingRouter.post('/vouchers/validate', notImplemented('POST /api/v1/marketing/vouchers/validate'));
marketingRouter.post('/affiliates/click', notImplemented('POST /api/v1/marketing/affiliates/click'));
marketingRouter.get('/email/queue', notImplemented('GET /api/v1/marketing/email/queue'));
marketingRouter.post('/email/queue/:id/dispatch', notImplemented('POST /api/v1/marketing/email/queue/:id/dispatch'));
marketingRouter.get('/email/track/open/:id', notImplemented('GET /api/v1/marketing/email/track/open/:id'));
marketingRouter.post('/events/track', notImplemented('POST /api/v1/marketing/events/track'));
