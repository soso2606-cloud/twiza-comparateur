'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function AidePage() {
  const router = useRouter();
  const { t } = useLanguage();

  const FAQS = [
    { q: t('aide_faq_1_q'), a: t('aide_faq_1_a') },
    { q: t('aide_faq_2_q'), a: t('aide_faq_2_a') },
    { q: t('aide_faq_3_q'), a: t('aide_faq_3_a') },
    { q: t('aide_faq_4_q'), a: t('aide_faq_4_a') },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">{t('aide_back')}</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Twiza Mobility</h1>
          <LanguageSwitcher />
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-light mb-3">{t('aide_title')}</h1>
        <p className="text-gray-400 mb-12">{t('aide_subtitle')}</p>

        <div className="space-y-4">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-6"
            >
              <h2 className="text-lg font-semibold text-white">{item.q}</h2>
              <p className="mt-2 text-sm text-gray-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}