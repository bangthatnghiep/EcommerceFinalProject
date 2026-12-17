import {
  EXPORT_COUNTRIES,
  HS_CODE_CATEGORIES,
  SUPPORTED_CURRENCIES,
  type ApiResponse,
  type HealthStatusData,
} from '@vietcraft/shared';
import cookieParser from 'cookie-parser';
import express, { type Request, type Response } from 'express';
import { getDatabaseStatus } from './config/database.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import {
  apiRateLimiter,
  corsMiddleware,
  helmetMiddleware,
  sanitizeNoSqlMiddleware,
} from './middleware/security.js';
import { analyticsRouter } from './modules/analytics/analytics.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { catalogRouter } from './modules/catalog/catalog.routes.js';
import { customsRouter } from './modules/customs/customs.routes.js';
import { marketingRouter } from './modules/marketing/marketing.routes.js';
import { ordersRouter } from './modules/orders/orders.routes.js';

export function createApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(sanitizeNoSqlMiddleware);
  app.use('/api', apiRateLimiter);

  // Health & Bootstrap Metadata
  app.get('/api/v1/health', (_req: Request, res: Response<ApiResponse<HealthStatusData>>) => {
    res.status(200).json({
      success: true,
      data: {
        service: 'vietcraft-global-api',
        status: 'ok',
        timestamp: new Date().toISOString(),
        database: getDatabaseStatus(),
        paymentMode: env.PAYMENT_MODE,
        environment: env.NODE_ENV,
      },
    });
  });

  app.get('/api/v1/meta/bootstrap', (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      data: {
        countries: EXPORT_COUNTRIES,
        currencies: SUPPORTED_CURRENCIES,
        categories: HS_CODE_CATEGORIES,
      },
    });
  });

  // International Technical SEO endpoints (Frontend & Marketing track expands dynamically from MongoDB)
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin/',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const baseUrl = env.CLIENT_URL;
    const routes = [
      { en: '/en', vi: '/vi', priority: '1.0' },
      { en: '/en/catalog', vi: '/vi/catalog', priority: '0.9' },
      { en: '/en/campaigns/artisan-gifts', vi: '/vi/campaigns/artisan-gifts', priority: '0.8' },
      { en: '/en/campaigns/specialty-coffee-export', vi: '/vi/campaigns/specialty-coffee-export', priority: '0.8' },
    ];

    const urlEntries = routes
      .flatMap((pair) => [pair.en, pair.vi].map((loc) => ({ loc, pair })))
      .map(
        ({ loc, pair }) => `  <url>
    <loc>${baseUrl}${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}${pair.en}" />
    <xhtml:link rel="alternate" hreflang="vi-VN" href="${baseUrl}${pair.vi}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${pair.en}" />
    <changefreq>weekly</changefreq>
    <priority>${pair.priority}</priority>
  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Domain Module Routers
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/catalog', catalogRouter);
  app.use('/api/v1/customs', customsRouter);
  app.use('/api/v1/orders', ordersRouter);
  app.use('/api/v1/marketing', marketingRouter);
  app.use('/api/v1/analytics', analyticsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
