'use client';

import React, { useEffect, useRef, useState } from 'react';

function parseTikTokUrl(url: string): { type: 'video' | 'profile' | 'unknown'; username?: string; videoId?: string } {
  const clean = url.replace(/\/$/, '').split('?')[0];
  const videoMatch = clean.match(/tiktok\.com\/@([^/]+)\/video\/(\d+)/);
  const profileMatch = clean.match(/tiktok\.com\/@([^/]+)/);
  if (videoMatch) return { type: 'video', username: videoMatch[1], videoId: videoMatch[2] };
  if (profileMatch) return { type: 'profile', username: profileMatch[1] };
  return { type: 'unknown' };
}

let tiktokScriptPromise: Promise<void> | null = null;
function loadTikTokScript() {
  if (typeof window === 'undefined') return Promise.resolve();
  if ((window as any).tiktokEmbed?.lib?.render || (window as any).tiktok?.refresh) return Promise.resolve();
  if (tiktokScriptPromise) return tiktokScriptPromise;
  const existing = document.querySelector('script[src*="tiktok.com/embed.js"]') as HTMLScriptElement | null;
  if (existing) {
    tiktokScriptPromise = new Promise<void>((resolve) => {
      if ((window as any).tiktokEmbed?.lib?.render || (window as any).tiktok?.refresh) return resolve();
      existing.addEventListener('load', () => resolve(), { once: true });
      setTimeout(resolve, 1500);
    });
    return tiktokScriptPromise;
  }
  tiktokScriptPromise = new Promise<void>((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://www.tiktok.com/embed.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.body.appendChild(script);
  });
  return tiktokScriptPromise;
}

function renderTikTok(container: HTMLElement | null) {
  if (!container) return;
  const w = window as any;
  if (w.tiktokEmbed?.lib?.render) {
    w.tiktokEmbed.lib.render(container);
    return;
  }
  if (w.tiktok?.refresh) {
    w.tiktok.refresh();
  }
}

export default function TikTokEmbed({ tiktokUrl, onUnavailable }: { tiktokUrl?: string; onUnavailable?: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [useIframeFallback, setUseIframeFallback] = useState(false);
  const [hasRendered, setHasRendered] = useState(false);

  useEffect(() => {
    if (!tiktokUrl) return;
    let cancelled = false;
    let tries = 0;

    const attempt = async () => {
      await loadTikTokScript();
      if (cancelled) return;
      const tick = () => {
        if (cancelled) return;
        renderTikTok(containerRef.current);
        const hasIframe = !!containerRef.current?.querySelector('iframe');
        if (hasIframe) setHasRendered(true);
        tries += 1;
        if (tries < 5 && !hasIframe) setTimeout(tick, 900 * tries);
      };
      tick();
    };

    attempt();

    const observer = new MutationObserver(() => {
      if (!containerRef.current) return;
      const iframe = containerRef.current.querySelector('iframe');
      const text = containerRef.current.textContent || '';
      if (iframe) setHasRendered(true);
      if (!iframe && (text.includes("couldn't find this account") || text.includes('not available'))) {
        onUnavailable?.();
      }
    });
    if (containerRef.current) {
      observer.observe(containerRef.current, { childList: true, subtree: true, characterData: true });
    }

    const fallbackTimer = setTimeout(() => {
      if (cancelled) return;
      const iframe = containerRef.current?.querySelector('iframe');
      if (!iframe) setUseIframeFallback(true);
    }, 4500);

    return () => {
      cancelled = true;
      observer.disconnect();
      clearTimeout(fallbackTimer);
    };
  }, [tiktokUrl, onUnavailable]);

  if (!tiktokUrl) return null;

  const parsed = parseTikTokUrl(tiktokUrl);
  const username = parsed.username;
  if (!username) return null;

  const href = parsed.type === 'video' && parsed.videoId
    ? `https://www.tiktok.com/@${username}/video/${parsed.videoId}`
    : `https://www.tiktok.com/@${username}`;

  const iframeSrc = parsed.type === 'video' && parsed.videoId
    ? `https://www.tiktok.com/player/v1/${parsed.videoId}?description=1&music_info=1`
    : `https://www.tiktok.com/embed/@${username}`;

  return (
    <div className="rounded-2xl overflow-hidden bg-card-bg border border-card-border">
      {useIframeFallback ? (
        <iframe
          src={iframeSrc}
          title={`TikTok ${username}`}
          className={parsed.type === 'video' ? 'w-full aspect-[9/16] min-h-[560px] border-0' : 'w-full min-h-[760px] border-0'}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <div ref={containerRef} className="overflow-hidden max-w-full min-h-[120px]">
          {parsed.type === 'video' && parsed.videoId ? (
            <blockquote
              className="tiktok-embed"
              cite={href}
              data-video-id={parsed.videoId}
              style={{ maxWidth: '100%', width: 605, minWidth: 325, margin: 0 }}
            >
              <section>
                <a target="_blank" rel="noopener noreferrer" href={href}>@{username}</a>
              </section>
            </blockquote>
          ) : (
            <blockquote
              className="tiktok-embed"
              cite={href}
              data-unique-id={username}
              data-embed-type="creator"
              style={{ maxWidth: '100%', width: 780, minWidth: 320, margin: 0 }}
            >
              <section>
                <a target="_blank" rel="noopener noreferrer" href={href}>@{username}</a>
              </section>
            </blockquote>
          )}
        </div>
      )}
      {!hasRendered && !useIframeFallback && (
        <div className="px-4 pb-4 -mt-2 text-center">
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-xs text-pink-400 hover:text-pink-300">
            Open @{username} on TikTok
          </a>
        </div>
      )}
    </div>
  );
}
