// Module: Backend & Security — backend/services-security
import { FileCheck2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { apiGet } from '../../lib/api';

export const VerifyDocumentPage: React.FC = () => {
  const { t } = useTranslation();
  const { code: routeCode } = useParams<{ code?: string }>();
  const [verifyCode, setVerifyCode] = useState(routeCode ?? 'VCG-INV-2026-DEMO');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCode.trim()) return;
    setLoading(true);
    try {
      const res = await apiGet<unknown>(
        `/customs/documents/verify/${encodeURIComponent(verifyCode.trim())}`
      );
      setStatusMessage(
        res.success
          ? JSON.stringify(res.data, null, 2)
          : `${res.error?.code ?? 'INFO'}: ${res.error?.message ?? 'Not implemented yet'}`
      );
    } catch {
      setStatusMessage('Unable to reach verification API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="border-b border-sand pb-6">
        <span className="font-mono text-xs text-jade uppercase tracking-wider">
          {t('pages.scaffoldBadge')} · backend/services-security
        </span>
        <h1 className="text-3xl font-semibold text-ink mt-1">{t('pages.verifyTitle')}</h1>
        <p className="text-sm text-slate mt-2">{t('pages.verifyDesc')}</p>
      </div>

      <form onSubmit={handleVerify} className="rounded-xl border border-sand bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            placeholder={t('pages.verifyPlaceholder')}
            className="flex-1 rounded-md border border-sand bg-cream px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-jade"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-jade px-5 py-2.5 text-sm font-semibold text-white hover:bg-jade-dark transition-colors cursor-pointer disabled:opacity-60"
          >
            <FileCheck2 className="w-4 h-4" />
            {t('pages.verifyAction')}
          </button>
        </div>

        {statusMessage && (
          <pre className="rounded-lg bg-cream border border-sand p-4 font-mono text-xs text-ink overflow-x-auto">
            {statusMessage}
          </pre>
        )}
      </form>
    </div>
  );
};
