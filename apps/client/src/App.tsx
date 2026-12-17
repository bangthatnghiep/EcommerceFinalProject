import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StorefrontLayout } from './components/layout/StorefrontLayout';
import { LocaleCurrencyProvider } from './context/LocaleCurrencyContext';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AnalyticsDashboardPage } from './pages/admin/AnalyticsDashboardPage';
import { CampaignLandingPage } from './pages/storefront/CampaignLandingPage';
import { CartCheckoutPage } from './pages/storefront/CartCheckoutPage';
import { CatalogPage } from './pages/storefront/CatalogPage';
import { HomePage } from './pages/storefront/HomePage';
import { ProductDetailPage } from './pages/storefront/ProductDetailPage';
import { VerifyDocumentPage } from './pages/storefront/VerifyDocumentPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LocaleCurrencyProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/en" replace />} />

          {/* Localized Storefront Routes (/en/... and /vi/...) */}
          <Route path="/:locale" element={<StorefrontLayout />}>
            <Route index element={<HomePage />} />
            <Route path="catalog" element={<CatalogPage />} />
            <Route path="products/:slug" element={<ProductDetailPage />} />
            <Route path="cart" element={<CartCheckoutPage />} />
            <Route path="campaigns/:slug" element={<CampaignLandingPage />} />
          </Route>

          {/* Public Customs Digital Signature Verification Routes */}
          <Route path="/verify" element={<StorefrontLayout />}>
            <Route index element={<VerifyDocumentPage />} />
            <Route path=":code" element={<VerifyDocumentPage />} />
          </Route>

          {/* Admin & Interactive BI Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/analytics" replace />} />
            <Route path="analytics" element={<AnalyticsDashboardPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/en" replace />} />
        </Routes>
      </LocaleCurrencyProvider>
    </BrowserRouter>
  );
};

export default App;
