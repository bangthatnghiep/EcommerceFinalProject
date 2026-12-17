// Module: Backend & Security — backend/services-security
import { Router, type Request, type Response } from 'express';
import type { ApiResponse } from '@vietcraft/shared';

export const catalogRouter = Router();

const notImplemented = (endpoint: string) => (_req: Request, res: Response<ApiResponse<never>>) => {
  res.status(501).json({
    success: false,
    error: {
      code: 'NOT_IMPLEMENTED',
      message: `${endpoint} is scaffolded for branch backend/services-security.`,
    },
  });
};

catalogRouter.get('/categories', notImplemented('GET /api/v1/catalog/categories'));
catalogRouter.get('/products', notImplemented('GET /api/v1/catalog/products'));
catalogRouter.get('/products/:slug', notImplemented('GET /api/v1/catalog/products/:slug'));
catalogRouter.post('/products/:id/reviews', notImplemented('POST /api/v1/catalog/products/:id/reviews'));
catalogRouter.post('/products', notImplemented('POST /api/v1/catalog/products'));
catalogRouter.patch('/products/:id', notImplemented('PATCH /api/v1/catalog/products/:id'));
