'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Bookmark, Share2, Check } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/lib/LanguageContext';
import { castVote, addFavorite, removeFavorite, getFavoriteIds } from '@/lib/db';
import { AuthPromptModal } from './AuthPromptModal';

interface Props {
  hostId: string;
  hostName: string;
  initialVotes: number;
}

export function HostActionBar({ hostId, hostName, initialVotes }: Props) {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const isJa = language === 'ja';
  const [votes, setVotes] = useState(initialVotes);
  const [voted, setVoted] = useState(false);
  const [voting, setVoting] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [shareMsg, setShareMsg] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    getFavoriteIds().then((ids) => {
      if (active) setFavorited(ids.includes(hostId));
    });
    return () => {
      active = false;
    };
  }, [user, hostId]);

  const isFavorited = !!user && favorited;

  const handleVote = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    if (voted || voting) return;
    setVoting(true);
    const result = await castVote(hostId, user.id);
    setVoting(false);
    if (result.success) {
      setVoted(true);
      setVotes((v) => v + 1);
    } else if (result.message === 'already_voted') {
      setVoted(true);
    } else if (result.message === 'daily_limit_reached') {
      setNotice(t('rank.daily_limit'));
      setTimeout(() => setNotice(''), 3000);
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    if (favLoading) return;
    setFavLoading(true);
    if (isFavorited) {
      const ok = await removeFavorite(hostId);
      if (ok) setFavorited(false);
    } else {
      const ok = await addFavorite(hostId);
      if (ok) setFavorited(true);
    }
    setFavLoading(false);
  };

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${hostName} — OshiHos`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareMsg(isJa ? 'コピーしました' : 'Copied!');
      setTimeout(() => setShareMsg(''), 2000);
    } catch {
      // user cancelled share
    }
  }, [hostName, isJa]);

  return (
    <>
      <div className="rounded-2xl border border-card-border bg-card-bg p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <motion.button
            onClick={handleVote}
            disabled={voting}
            whileTap={{ scale: 0.98 }}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold tracking-wide transition-all cursor-pointer ${
              voted
                ? 'bg-accent/10 text-accent border border-accent/30 cursor-default'
                : 'bg-gradient-to-r from-accent to-accent-light text-background shadow-lg shadow-accent/20 hover:shadow-accent/40 hover:scale-[1.01]'
            }`}
          >
            <Heart className={`w-4 h-4 ${voted ? 'fill-accent' : ''}`} />
            {voting ? '...' : voted ? t('rank.voted') : t('rank.vote')}
            <span className="ml-1 rounded-full bg-black/10 px-2 py-0.5 text-xs font-black tabular-nums">
              {votes.toLocaleString()}
            </span>
          </motion.button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleFavorite}
              disabled={favLoading}
              aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                isFavorited
                  ? 'bg-accent text-background border-accent'
                  : 'bg-background/60 text-zinc-400 border-card-border hover:text-accent hover:border-accent/40'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isFavorited ? 'fill-background' : ''}`} />
            </button>

            <button
              onClick={handleShare}
              aria-label="Share this host"
              className="relative w-12 h-12 rounded-xl flex items-center justify-center border border-card-border bg-background/60 text-zinc-400 hover:text-accent hover:border-accent/40 transition-all cursor-pointer"
            >
              {shareMsg ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
              {shareMsg && (
                <span className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[10px] font-semibold text-background">
                  {shareMsg}
                </span>
              )}
            </button>
          </div>
        </div>

        {notice && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-center text-xs font-medium text-amber-500"
          >
            {notice}
          </motion.p>
        )}
      </div>

      <AuthPromptModal open={showAuth} onClose={() => setShowAuth(false)} />
    </>
  );
}

export default HostActionBar;
