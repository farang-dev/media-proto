'use client';

import React from 'react';
import { useLanguage } from '@/lib/LanguageContext';

type Props = {
  qaData: Record<string, string>;
  qaDataEn?: Record<string, { q: string; a: string }> | null;
};

export default function HostProfileQA({ qaData, qaDataEn }: Props) {
  const { language } = useLanguage();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {Object.entries(qaData).map(([key, answer]) => {
        const en = qaDataEn?.[key];
        const question = language === 'en' ? (en?.q || key) : key;
        const answerText = language === 'en' ? (en?.a || String(answer)) : String(answer);
        return (
          <div key={key} className="rounded-xl bg-card-bg border border-card-border p-4">
            <p className="text-[11px] font-semibold text-accent uppercase tracking-wider mb-2">{question}</p>
            <p className="text-sm text-foreground leading-relaxed">{answerText}</p>
          </div>
        );
      })}
    </div>
  );
}
