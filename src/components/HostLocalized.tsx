'use client';

import { useLanguage } from '@/lib/LanguageContext';

export default function HostLocalized({ ja, en }: { ja: string; en: string }) {
  const { language } = useLanguage();
  return <>{language === 'ja' ? ja : en}</>;
}
