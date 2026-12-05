'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, ExternalLink, Play } from 'lucide-react';

type ParsedInstagram = {
  type: 'post' | 'profile' | 'unknown';
  username?: string;
  shortcode?: string;
};

function parseInstagramUrl(url: string): ParsedInstagram {
  const clean = url.trim().replace(/\/$/, '');
  const post = clean.match(/instagram\.com\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  if (post) {
    return { type: 'post', shortcode: post[2] };
  }
  const profile = clean.match(/instagram\.com\/([^/?#]+)/);
  if (profile && !['p', 'reel', 'reels', 'tv', 'explore', 'accounts', 'stories'].includes(profile[1])) {
    return { type: 'profile', username: profile[1].replace(/^@/, '') };
  }
  return { type: 'unknown' };
}

let igScriptPromise: Promise<void> | null = null;
function loadInstagramScript() {
  if (typeof window === 'undefined') return Promise.resolve();
  const w = window as any;
  if (w.instgrm?.Embeds?.process) return Promise.resolve();
  if (igScriptPromise) return igScriptPromise;
  const existing = document.querySelector('script[src*="instagram.com/embed.js"]') as HTMLScriptElement | null;
  if (existing) {
    igScriptPromise = new Promise<void>((resolve) => {
      if ((window as any).instgrm?.Embeds?.process) return resolve();
      existing.addEventListener('load', () => resolve(), { once: true });
      setTimeout(resolve, 1500);
    });
    return igScriptPromise;
  }
  igScriptPromise = new Promise<void>((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://www.instagram.com/embed.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.body.appendChild(script);
  });
  return igScriptPromise;
}

interface InstagramSectionProps {
  instagramUrl: string;
  hostName: string;
  images?: string[];
}

export default function InstagramSection({ instagramUrl, hostName, images = [] }: InstagramSectionProps) {
  const parsed = useMemo(() => parseInstagramUrl(instagramUrl), [instagramUrl]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [embedReady, setEmbedReady] = useState(false);
  const [profileBlocked, setProfileBlocked] = useState(false);
  const photos = images.filter(Boolean).slice(0, 9);

  useEffect(() => {
    if (parsed.type !== 'post' || !parsed.shortcode) return;
    let cancelled = false;
    loadInstagramScript().then(() => {
      if (cancelled) return;
      const w = window as any;
      w.instgrm?.Embeds?.process?.();
      setEmbedReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [parsed.type, parsed.shortcode]);

  useEffect(() => {
    if (parsed.type !== 'profile') return;
    setEmbedReady(false);
    setProfileBlocked(false);
    const t = setTimeout(() => {
      const iframe = containerRef.current?.querySelector('iframe');
      if (!iframe) setProfileBlocked(true);
      else setEmbedReady(true);
    }, 3500);
    return () => clearTimeout(t);
  }, [parsed.type, parsed.username]);

  if (parsed.type === 'unknown') return null;

  if (parsed.type === 'post' && parsed.shortcode) {
    const permalink = `https://www.instagram.com/p/${parsed.shortcode}/`;
    return (
      <div className="rounded-2xl border border-card-border bg-card-bg p-4">
        <div ref={containerRef} className="flex justify-center">
          <blockquote
            className="instagram-media"
            data-instgrm-permalink={permalink}
            data-instgrm-version="14"
            style={{ background: '#FFF', border: 0, margin: 0, maxWidth: 540, minWidth: 280, width: '100%' }}
          >
            <a href={permalink} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">
              View this post on Instagram
            </a>
          </blockquote>
        </div>
        {!embedReady && (
          <p className="mt-2 text-center text-xs text-zinc-500">
            If the post does not load,{' '}
            <a href={permalink} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              open it on Instagram
            </a>
            .
          </p>
        )}
      </div>
    );
  }

  const profileUrl = `https://www.instagram.com/${parsed.username}/`;
  const handle = `@${parsed.username}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-card-border bg-card-bg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-border bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-amber-400/10 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-amber-400 text-white shadow-lg shadow-pink-500/20">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">Instagram</p>
            <p className="text-sm font-bold text-foreground">{handle}</p>
          </div>
        </div>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Follow
        </a>
      </div>

      {!profileBlocked ? (
        <div className="p-3 sm:p-4">
          <div ref={containerRef} className="overflow-hidden rounded-xl bg-white">
            <iframe
              src={`${profileUrl}embed/`}
              title={`${handle} Instagram`}
              className="h-[520px] w-full border-0"
              loading="lazy"
              onLoad={() => setEmbedReady(true)}
            />
          </div>
          {!embedReady && (
            <p className="mt-3 text-center text-xs text-zinc-500">Loading Instagram preview…</p>
          )}
        </div>
      ) : photos.length > 0 ? (
        <div className="grid grid-cols-3 gap-1 p-1">
          {photos.map((src, i) => (
            <a
              key={`${src}-${i}`}
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden rounded-lg bg-background"
            >
              <img
                src={src}
                alt={`${hostName} ${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/35">
                <Play className="h-6 w-6 text-white opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="px-5 py-8 text-center">
          <p className="text-sm text-zinc-500">Follow {handle} for the latest photos and stories.</p>
        </div>
      )}

      <div className="px-4 pb-4 sm:px-5">
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-light transition-colors"
        >
          View {handle} on Instagram
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
