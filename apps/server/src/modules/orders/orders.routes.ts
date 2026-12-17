// Module: Backend & Security — backend/services-security
import { Router, type Request, type Response } from 'express';
import type { ApiResponse } from '@vietcraft/shared';

export const ordersRouter = Router();

const notImplemented = (endpoint: string) => (_req: Request, res: Response<ApiResponse<never>>) => {
  res.status(501).json({
    success: false,
    error: {
      code: 'NOT_IMPLEMENTED',
      message: `${endpoint} is scaffolded for branch backend/services-security.`,
    },
  });
};

ordersRouter.get('/cart', notImplemented('GET /api/v1/orders/cart'));
ordersRouter.put('/cart/items', notImplemented('PUT /api/v1/orders/cart/items'));
ordersRouter.post('/checkout', notImplemented('POST /api/v1/orders/checkout'));
ordersRouter.post('/payments/simulator/confirm', notImplemented('POST /api/v1/orders/payments/simulator/confirm'));
ordersRouter.post('/payments/webhook', notImplemented('POST /api/v1/orders/payments/webhook'));
ordersRouter.get('/my', notImplemented('GET /api/v1/orders/my'));
ordersRouter.get('/:orderNumber', notImplemented('GET /api/v1/orders/:orderNumber'));
ordersRouter.patch('/:orderNumber/milestones', notImplemented('PATCH /api/v1/orders/:orderNumber/milestones'));
