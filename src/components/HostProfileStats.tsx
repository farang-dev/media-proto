'use client';

import React from 'react';
import { Cake, Ruler, Droplets, Eye } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

function normalizeBirthday(raw: string): string {
  const match = raw.match(/^(\d{1,2})-(\d{1,2})$/);
  if (match) {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const m = parseInt(match[1], 10);
    const d = parseInt(match[2], 10);
    if (m >= 1 && m <= 12) return `${months[m - 1]} ${d}`;
  }
  return raw;
}

function looksLikeDate(value: string): boolean {
  return /^\d{1,2}-\d{1,2}$/.test(value) || /^\d{4}-\d{1,2}-\d{1,2}$/.test(value);
}

type Props = {
  birthday?: string | null;
  height?: string | null;
  bloodType?: string | null;
  viewCount?: number | null;
};

export default function HostProfileStats({ birthday, height, bloodType, viewCount }: Props) {
  const { language } = useLanguage();
  const isJa = language === 'ja';
  const labels = isJa
    ? { birthday: '誕生日', height: '身長', blood: '血液型', views: '閲覧数' }
    : { birthday: 'Birthday', height: 'Height', blood: 'Blood Type', views: 'Views' };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {birthday && looksLikeDate(birthday) && (
        <div className="rounded-xl border border-card-border bg-card-bg p-4 transition-colors hover:border-accent/30">
          <Cake className="w-4 h-4 text-accent mb-1" />
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{labels.birthday}</p>
          <p className="text-sm font-semibold mt-0.5">{normalizeBirthday(birthday)}</p>
        </div>
      )}
      {height && (
        <div className="rounded-xl border border-card-border bg-card-bg p-4 transition-colors hover:border-accent/30">
          <Ruler className="w-4 h-4 text-accent mb-1" />
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{labels.height}</p>
          <p className="text-sm font-semibold mt-0.5">{height}</p>
        </div>
      )}
      {bloodType && bloodType !== '?' && (
        <div className="rounded-xl border border-card-border bg-card-bg p-4 transition-colors hover:border-accent/30">
          <Droplets className="w-4 h-4 text-accent mb-1" />
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{labels.blood}</p>
          <p className="text-sm font-semibold mt-0.5">{bloodType}</p>
        </div>
      )}
      <div className="rounded-xl border border-card-border bg-card-bg p-4 transition-colors hover:border-accent/30">
        <Eye className="w-4 h-4 text-accent-light mb-1" />
        <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{labels.views}</p>
        <p className="text-sm font-semibold mt-0.5">{(viewCount || 0).toLocaleString()}</p>
      </div>
    </div>
  );
}
