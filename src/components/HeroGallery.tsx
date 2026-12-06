'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { Host, getTopHosts } from '../lib/db';
import { useLanguage } from '../lib/LanguageContext';
import { getEnglishName } from '../lib/japanese';

const HERO_LIMIT = 12;
const HERO_POOL = 120;
const PLACEHOLDER_PATTERNS = ['staff_pr.jpg', 'staff.jpg', 'noimage', 'no_image', 'nowprinting', 'nophoto', '/img/com/', '/img/common/', '/common/', 'dummy', 'default', 'coming_soon'];

function isRealImage(u: unknown): u is string {
  if (typeof u !== 'string' || !u.startsWith('http')) return false;
  const lower = u.toLowerCase();
  return !PLACEHOLDER_PATTERNS.some((p) => lower.includes(p));
}

function getMainImage(host: Host): string | null {
  return (host.image_urls || []).find(isRealImage) || null;
}

function shuffle<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickHeroHosts(hosts: Host[], limit: number) {
  const withImages = hosts.filter((h) => !!getMainImage(h));
  if (withImages.length <= limit) return shuffle(withImages);

  // Mix: mostly popular hosts, plus some fresh picks each load.
  const popularCut = Math.min(24, withImages.length);
  const popular = withImages.slice(0, popularCut);
  const rest = withImages.slice(popularCut);
  const popularPickCount = Math.min(Math.ceil(limit * 0.6), popular.length);
  const picked: Host[] = [...shuffle(popular).slice(0, popularPickCount)];

  const used = new Set(picked.map((h) => h.id));
  const restShuffled = shuffle(rest);
  for (const h of restShuffled) {
    if (picked.length >= limit) break;
    if (used.has(h.id)) continue;
    picked.push(h);
    used.add(h.id);
  }
  if (picked.length < limit) {
    for (const h of shuffle(popular)) {
      if (picked.length >= limit) break;
      if (used.has(h.id)) continue;
      picked.push(h);
      used.add(h.id);
    }
  }
  return shuffle(picked);
}

function HostCard({ host, language, onBroken }: { host: Host; language: string; onBroken: (id: string) => void }) {
  const name = language === 'ja' ? host.name_ja : getEnglishName(host.name_ja, host.name_en);
  const shopName = host.shop
    ? (language === 'ja' ? host.shop.name_ja : getEnglishName(host.shop.name_ja, host.shop.name_en))
    : '';
  const mainImage = getMainImage(host);
  if (!mainImage) return null;

  return (
    <Link href={`/host/${host.id}`} className="group block shrink-0 snap-start">
      <div className="w-[180px] sm:w-[200px] rounded-2xl overflow-hidden bg-card-bg border border-card-border hover:border-accent/30 transition-all duration-300">
        <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900/40">
          <img
            src={mainImage}
            alt={name}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105 host-img"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => onBroken(host.id)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent" />
          {host.votes_count !== undefined && host.votes_count > 0 && (
            <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm rounded-full px-2.5 py-1 flex items-center gap-1 text-[10px] text-accent-light font-semibold">
              <Heart className="w-2.5 h-2.5" />
              {host.votes_count}
            </div>
          )}
        </div>
        <div className="p-3">
          {shopName && (
            <p className="text-[9px] font-semibold text-accent uppercase tracking-wider truncate mb-0.5">
              {shopName}
            </p>
          )}
          <p className="text-sm font-bold font-serif text-foreground truncate group-hover:text-accent transition-colors">
            {name}
          </p>
        </div>
      </div>
    </Link>
  );
}

function AutoScrollRow({
  hosts,
  language,
  reverse,
  onBroken,
}: {
  hosts: Host[];
  language: string;
  reverse?: boolean;
  onBroken: (id: string) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || hosts.length === 0) return;

    let rafId = 0;
    let scrollPos = 0;
    let started = false;
    const speed = 0.35;

    const animate = () => {
      const maxScroll = el.scrollWidth / 2;
      if (maxScroll > 0) {
        if (!started) {
          scrollPos = reverse ? maxScroll : 0;
          el.scrollLeft = scrollPos;
          started = true;
        }
        if (reverse) {
          scrollPos -= speed;
          if (scrollPos <= 0) scrollPos = maxScroll;
        } else {
          scrollPos += speed;
          if (scrollPos >= maxScroll) scrollPos -= maxScroll;
        }
        el.scrollLeft = scrollPos;
      }
      rafId = requestAnimationFrame(animate);
    };

    const pause = () => cancelAnimationFrame(rafId);
    const resume = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(animate);
    };

    el.addEventListener('mouseenter', pause);
    el.addEventListener('mouseleave', resume);
    el.addEventListener('touchstart', pause, { passive: true });
    el.addEventListener('touchend', resume, { passive: true });

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('mouseenter', pause);
      el.removeEventListener('mouseleave', resume);
      el.removeEventListener('touchstart', pause);
      el.removeEventListener('touchend', resume);
    };
  }, [hosts, reverse]);

  const base = hosts.length > 0 ? hosts : [];
  const doubled = base.length < 8 ? [...base, ...base, ...base, ...base] : [...base, ...base];

  return (
    <div
      ref={scrollRef}
      className="flex gap-4 overflow-x-hidden"
      style={{ scrollbarWidth: 'none' }}
    >
      {doubled.map((host, i) => (
        <HostCard key={`${host.id}-${i}`} host={host} language={language} onBroken={onBroken} />
      ))}
    </div>
  );
}

export const HeroGallery: React.FC = () => {
  const { language } = useLanguage();
  const [hosts, setHosts] = useState<Host[]>([]);
  const [loading, setLoading] = useState(true);
  const [brokenIds, setBrokenIds] = useState<Record<string, true>>({});

  useEffect(() => {
    let active = true;
    getTopHosts(HERO_POOL).then((data) => {
      if (!active) return;
      setHosts(pickHeroHosts(data, HERO_LIMIT));
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setHosts([]);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const visible = hosts.filter((h) => !brokenIds[h.id]);
  const markBroken = (id: string) => setBrokenIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {[0, 1].map((row) => (
          <div key={row} className="flex justify-center gap-4 px-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-[180px] sm:w-[200px] rounded-2xl bg-card-bg border border-card-border overflow-hidden animate-pulse shrink-0">
                <div className="aspect-[3/4] bg-black/5" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-black/5 rounded-full w-3/4" />
                  <div className="h-2 bg-black/5 rounded-full w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (visible.length === 0) return null;

  const mid = Math.ceil(visible.length / 2);
  const topRow = visible.slice(0, mid);
  const bottomRow = visible.slice(mid);

  return (
    <div className="relative w-full max-w-7xl mx-auto">
      <div className="flex flex-col gap-5">
        <AutoScrollRow hosts={topRow} language={language} onBroken={markBroken} />
        <AutoScrollRow hosts={bottomRow.length > 0 ? bottomRow : topRow} language={language} reverse onBroken={markBroken} />
      </div>
    </div>
  );
};
