'use client';

import React, { useState } from 'react';

function parseTikTokUrl(url: string): { type: 'video' | 'profile' | 'unknown'; username?: string; videoId?: string } {
  const clean = url.replace(/\/$/, '').split('?')[0];
  const videoMatch = clean.match(/tiktok\.com\/@([^/]+)\/video\/(\d+)/);
  const profileMatch = clean.match(/tiktok\.com\/@([^/]+)/);
  if (videoMatch) return { type: 'video', username: videoMatch[1], videoId: videoMatch[2] };
  if (profileMatch) return { type: 'profile', username: profileMatch[1] };
  return { type: 'unknown' };
}

export default function TikTokEmbed({ tiktokUrl, onUnavailable }: { tiktokUrl?: string; onUnavailable?: () => void }) {
  const [failed, setFailed] = useState(false);

  if (!tiktokUrl) return null;
  const parsed = parseTikTokUrl(tiktokUrl);
  const username = parsed.username;
  if (!username) return null;

  const href = parsed.type === 'video' && parsed.videoId
    ? `https://www.tiktok.com/@${username}/video/${parsed.videoId}`
    : `https://www.tiktok.com/@${username}`;

  const iframeSrc = parsed.type === 'video' && parsed.videoId
    ? `https://www.tiktok.com/player/v1/${parsed.videoId}?description=1&music_info=1&autoplay=0`
    : `https://www.tiktok.com/embed/@${username}`;

  if (failed) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="block rounded-2xl border border-card-border bg-card-bg p-6 text-center hover:border-pink-400/30 transition-colors"
      >
        <p className="text-sm font-semibold text-pink-400">Open @{username} on TikTok</p>
      </a>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden bg-card-bg border border-card-border">
      <iframe
        src={iframeSrc}
        title={`TikTok ${username}`}
        className={parsed.type === 'video' ? 'w-full aspect-[9/16] min-h-[560px] border-0' : 'w-full min-h-[760px] border-0'}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        onError={() => { setFailed(true); onUnavailable?.(); }}
      />
      <div className="px-4 py-3 text-center border-t border-card-border">
        <a href={href} target="_blank" rel="noopener noreferrer" className="text-xs text-pink-400 hover:text-pink-300 font-semibold">
          Open @{username} on TikTok
        </a>
      </div>
    </div>
  );
}
