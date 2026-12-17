// Module: Backend & Security — backend/services-security
import { Router, type Request, type Response } from 'express';
import type { ApiResponse } from '@vietcraft/shared';

export const authRouter = Router();

const notImplemented = (endpoint: string) => (_req: Request, res: Response<ApiResponse<never>>) => {
  res.status(501).json({
    success: false,
    error: {
      code: 'NOT_IMPLEMENTED',
      message: `${endpoint} is scaffolded for branch backend/services-security.`,
    },
  });
};

authRouter.post('/register', notImplemented('POST /api/v1/auth/register'));
authRouter.post('/login', notImplemented('POST /api/v1/auth/login'));
authRouter.post('/refresh', notImplemented('POST /api/v1/auth/refresh'));
authRouter.post('/logout', notImplemented('POST /api/v1/auth/logout'));
authRouter.get('/me', notImplemented('GET /api/v1/auth/me'));
