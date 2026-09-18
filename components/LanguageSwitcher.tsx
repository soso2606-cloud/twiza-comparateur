'use client';

import { useState } from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { LANGUAGES, Lang } from '@/lib/i18n/translations';

export default function LanguageSwitcher({
  mobile = false,
  languages,
}: {
  mobile?: boolean;
  languages?: Lang[];
}) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const options = languages ? LANGUAGES.filter((l) => languages.includes(l.code)) : LANGUAGES;

  if (mobile) {
    return (
      <div className="flex gap-2">
        {options.map((l) => (
          <button
            key={l.code}
            onClick={() => setLang(l.code)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
              lang === l.code
                ? 'bg-amber-500 text-black'
                : 'bg-gray-800/50 text-gray-400 hover:text-white'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 text-gray-400 hover:text-amber-500 transition text-sm"
      >
        <Globe size={18} />
        {LANGUAGES.find((l) => l.code === lang)?.label}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-36 bg-gray-900 border border-amber-500/20 rounded-lg shadow-2xl overflow-hidden z-50">
          {options.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code);
                setOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 text-sm transition ${
                lang === l.code
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
