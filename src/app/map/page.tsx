'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BadgeJapaneseYen,
  Building2,
  CalendarClock,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Dices,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { Shop, getShopsWithCoordinates } from '@/lib/db';
import { useLanguage } from '@/lib/LanguageContext';
import { getGoogleMapsUrl } from '@/lib/japanese';
import {
  getGroupDescription,
  getGroupStyle,
  getShopAddress,
  getShopDescription,
  getShopFeatures,
  getShopGroupName,
  getShopGroupStyle,
  getShopImages,
  getShopName,
  getShopPrimaryImage,
  getShopSystemInfo,
  type GroupStyle,
} from '@/lib/shopMap';
import ClubMap from '@/components/ClubMap';

type GroupInfo = {
  id: string;
  name: string;
  count: number;
  logo?: string;
  description: string;
  image?: string;
  style: GroupStyle;
};

type SortKey = 'featured' | 'name' | 'group';

function tx(language: string, ja: string, en: string) {
  return language === 'ja' ? ja : en;
}

function initialOf(shop: Shop) {
  return getShopName(shop, 'ja').trim().slice(0, 1) || '★';
}

function featuredScore(shop: Shop) {
  const hasImage = getShopPrimaryImage(shop) ? 2 : 0;
  const hasDescription = getShopDescription(shop, 'en') || getShopDescription(shop, 'ja') ? 1.5 : 0;
  const imageCount = Math.min(shop.image_urls?.length || 0, 5) * 0.2;
  const hasSystemInfo = shop.system_info_ja || shop.system_info_en ? 0.5 : 0;
  return hasImage + hasDescription + imageCount + hasSystemInfo;
}

function ShopImage({ shop, className }: { shop: Shop; className?: string }) {
  const style = getShopGroupStyle(shop);
  const image = getShopPrimaryImage(shop);

  return (
    <div
      className={`relative overflow-hidden ${className || ''}`}
      style={{ background: `linear-gradient(135deg, ${style.from}, ${style.to})` }}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        {shop.group?.logo_url ? (
          <img
            src={shop.group.logo_url}
            alt=""
            className="w-12 h-12 object-contain opacity-70"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <span className="text-3xl font-black font-serif text-white/70">{initialOf(shop)}</span>
        )}
      </div>
      {image && (
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      )}
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-card-border bg-background px-3 py-2">
      <Icon className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">{label}</p>
        <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2">{value}</p>
      </div>
    </div>
  );
}

function SelectedClubPanel({
  shop,
  language,
  onSurprise,
}: {
  shop: Shop;
  language: string;
  onSurprise: () => void;
}) {
  const images = getShopImages(shop);
  const [imageIndex, setImageIndex] = useState(0);
  const style = getShopGroupStyle(shop);
  const name = getShopName(shop, language);
  const groupName = getShopGroupName(shop, language);
  const description = getShopDescription(shop, language);
  const groupDescription = getGroupDescription(shop, language);
  const address = getShopAddress(shop, language);
  const features = getShopFeatures(shop, language);
  const system = getShopSystemInfo(shop, language);
  const heroImage = images[imageIndex % Math.max(images.length, 1)];

  const go = (direction: number) => {
    if (images.length < 2) return;
    setImageIndex((current) => (current + direction + images.length) % images.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="rounded-3xl border border-accent/25 bg-card-bg overflow-hidden shadow-sm"
    >
      <div className="relative h-48 sm:h-56" style={{ background: `linear-gradient(135deg, ${style.from}, ${style.to})` }}>
        <div className="absolute inset-0 flex items-center justify-center">
          {shop.group?.logo_url ? (
            <img
              src={shop.group.logo_url}
              alt=""
              className="w-20 h-20 object-contain opacity-70"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-5xl font-black font-serif text-white/60">{initialOf(shop)}</span>
          )}
        </div>
        {heroImage && (
          <img
            key={heroImage}
            src={heroImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            referrerPolicy="no-referrer"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center backdrop-blur hover:bg-black/65 transition-colors"
              aria-label={tx(language, '前の写真', 'Previous photo')}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center backdrop-blur hover:bg-black/65 transition-colors"
              aria-label={tx(language, '次の写真', 'Next photo')}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white"
            style={{ background: style.hex }}
          >
            <Building2 className="w-2.5 h-2.5" />
            {groupName}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-serif text-white leading-tight mt-1.5 drop-shadow-lg">
            {name}
          </h2>
        </div>
      </div>

      {images.length > 1 && (
        <div className="flex gap-1.5 px-4 pt-3 overflow-x-auto">
          {images.slice(0, 8).map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setImageIndex(index)}
              className={`relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border transition-all ${
                index === imageIndex ? 'border-accent ring-1 ring-accent/40' : 'border-card-border opacity-60 hover:opacity-100'
              }`}
              aria-label={tx(language, '写真を選択', 'Select photo')}
            >
              <img
                src={image}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </button>
          ))}
        </div>
      )}

      <div className="p-4 sm:p-5 space-y-4">
        {description && (
          <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
        )}

        {features.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {features.map((feature) => (
              <span
                key={feature}
                className="rounded-full border border-accent/20 bg-accent/5 px-2.5 py-1 text-[10px] font-semibold text-accent"
              >
                {feature}
              </span>
            ))}
          </div>
        )}

        {(system.hours || system.firstPrice || system.closed) && (
          <div className="grid grid-cols-1 gap-1.5">
            {system.hours && <InfoRow icon={Clock} label={tx(language, '営業時間', 'Hours')} value={system.hours} />}
            {system.firstPrice && (
              <InfoRow icon={BadgeJapaneseYen} label={tx(language, '初回料金', 'First visit')} value={system.firstPrice} />
            )}
            {system.closed && <InfoRow icon={CalendarClock} label={tx(language, '定休日', 'Closed')} value={system.closed} />}
          </div>
        )}

        {address && (
          <p className="flex items-start gap-2 text-xs text-zinc-500">
            <MapPin className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
            <span>{address}</span>
          </p>
        )}

        {groupDescription && (
          <div className="rounded-2xl border border-card-border bg-background p-3">
            <div className="flex items-center gap-2 mb-1.5">
              {shop.group?.logo_url ? (
                <img
                  src={shop.group.logo_url}
                  alt=""
                  className="w-6 h-6 object-contain"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Building2 className="w-4 h-4 text-accent" />
              )}
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                {tx(language, 'グループについて', 'About the group')}
              </p>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed line-clamp-3">{groupDescription}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/clubs/${shop.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          >
            {tx(language, '店舗ページを見る', 'View club page')}
            <ArrowRight className="w-4 h-4" />
          </Link>
          {shop.address_ja && (
            <a
              href={getGoogleMapsUrl(getShopName(shop, 'ja'), shop.address_ja)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-card-border bg-background px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:border-accent/40 hover:text-accent transition-colors"
            >
              <Navigation className="w-4 h-4" />
              {tx(language, '経路', 'Directions')}
            </a>
          )}
          <button
            type="button"
            onClick={onSurprise}
            className="inline-flex items-center gap-1.5 rounded-xl border border-card-border bg-background px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:border-accent/40 hover:text-accent transition-colors"
          >
            <Dices className="w-4 h-4" />
            {tx(language, '別の店', 'Shuffle')}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function EmptyDiscoverPanel({
  picks,
  language,
  onSurprise,
  onSelect,
  onHover,
}: {
  picks: Shop[];
  language: string;
  onSurprise: () => void;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <div className="relative overflow-hidden rounded-3xl border border-accent/25 bg-gradient-to-br from-accent/15 via-card-bg to-card-bg p-5">
        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-accent/10 blur-2xl" />
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
            {tx(language, 'お気に入りを発見', 'Find your next oshi')}
          </p>
          <h2 className="mt-1 text-2xl font-black font-serif leading-tight">
            {tx(language, '歌舞伎町を、もっと自由に歩こう。', 'Explore Kabukicho club by club.')}
          </h2>
          <p className="mt-2 text-sm text-zinc-500 leading-relaxed">
            {tx(
              language,
              'グループで絞り込む、クラスターを開く、気になる店の雰囲気を読む。気分に合わせて新しいホストクラブを見つけよう。',
              'Filter by host group, open a map cluster, and preview each club’s vibe before you go. Let the neighborhood surprise you.'
            )}
          </p>
          <button
            type="button"
            onClick={onSurprise}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          >
            <Dices className="w-4 h-4" />
            {tx(language, 'インスパイアして！', 'Surprise me')}
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-card-border bg-card-bg p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold">{tx(language, '今夜の注目クラブ', "Tonight's spotlight")}</p>
          <Sparkles className="w-4 h-4 text-accent" />
        </div>
        <div className="space-y-2">
          {picks.map((shop) => (
            <button
              key={shop.id}
              type="button"
              onClick={() => onSelect(shop.id)}
              onMouseEnter={() => onHover(shop.id)}
              onMouseLeave={() => onHover(null)}
              className="group flex w-full items-center gap-3 rounded-2xl border border-transparent p-2 text-left transition-colors hover:border-accent/30 hover:bg-accent/5"
            >
              <ShopImage shop={shop} className="w-16 h-16 rounded-xl shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-tight truncate">{getShopName(shop, language)}</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent truncate mt-0.5">
                  {getShopGroupName(shop, language)}
                </p>
                <p className="text-[11px] text-zinc-500 leading-snug line-clamp-2 mt-0.5">
                  {getShopDescription(shop, language) || getShopAddress(shop, language)}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-accent transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function DiscoveryCard({
  shop,
  language,
  active,
  onSelect,
  onHover,
}: {
  shop: Shop;
  language: string;
  active: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const style = getShopGroupStyle(shop);
  const name = getShopName(shop, language);
  const description = getShopDescription(shop, language);
  const address = getShopAddress(shop, language);
  const features = getShopFeatures(shop, language).slice(0, 3);

  return (
    <button
      type="button"
      onClick={() => onSelect(shop.id)}
      onMouseEnter={() => onHover(shop.id)}
      onMouseLeave={() => onHover(null)}
      className={`group relative overflow-hidden rounded-2xl border bg-card-bg text-left transition-all duration-300 hover:-translate-y-0.5 ${
        active
          ? 'border-accent ring-1 ring-accent/30 shadow-lg'
          : 'border-card-border hover:border-accent/40 hover:shadow-md'
      }`}
      aria-label={name}
    >
      <div className="relative h-44 overflow-hidden">
        <ShopImage shop={shop} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

        <span
          className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white shadow"
          style={{ background: style.hex }}
        >
          <Building2 className="w-2.5 h-2.5" />
          {getShopGroupName(shop, language)}
        </span>

        <span className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
          <MapPin className="w-3.5 h-3.5" />
        </span>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-lg font-black font-serif leading-tight text-white drop-shadow-lg">
            {name}
          </h3>
          {address && <p className="mt-0.5 text-[10px] text-white/60 truncate">{address}</p>}
        </div>
      </div>

      <div className="p-4 space-y-2.5">
        {description && (
          <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">{description}</p>
        )}
        {features.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {features.map((feature) => (
              <span
                key={feature}
                className="rounded-full border border-card-border bg-background px-2 py-0.5 text-[9px] font-semibold text-zinc-500"
              >
                {feature}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between pt-0.5">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-500">
            <MapPin className="w-3 h-3 text-accent" />
            {tx(language, 'マップで見る', 'Show on map')}
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </button>
  );
}

export default function MapPage() {
  const { language } = useLanguage();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [photosOnly, setPhotosOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [hoveredShopId, setHoveredShopId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);
  const mapSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    getShopsWithCoordinates().then((data) => {
      if (!active) return;
      setShops(data.filter((shop) => typeof shop.latitude === 'number' && typeof shop.longitude === 'number'));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const groups = useMemo<GroupInfo[]>(() => {
    const map = new Map<string, GroupInfo>();
    for (const shop of shops) {
      const id = shop.group?.id || 'independent';
      if (!map.has(id)) {
        map.set(id, {
          id,
          name: getShopGroupName(shop, language),
          count: 0,
          logo: shop.group?.logo_url || undefined,
          description: getGroupDescription(shop, language),
          image: shop.group?.image_urls?.[0],
          style: getGroupStyle(shop.group?.name_ja || shop.group?.name_en || shop.group_name),
        });
      }
      const entry = map.get(id);
      if (entry) entry.count += 1;
    }
    return [...map.values()].sort((a, b) => {
      if (a.id === 'independent') return 1;
      if (b.id === 'independent') return -1;
      return b.count - a.count || a.name.localeCompare(b.name);
    });
  }, [shops, language]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const collator = new Intl.Collator(language === 'ja' ? 'ja' : 'en');

    const list = shops.filter((shop) => {
      const groupId = shop.group?.id || 'independent';
      if (groupFilter !== 'all' && groupId !== groupFilter) return false;
      if (photosOnly && !getShopPrimaryImage(shop)) return false;
      if (!q) return true;

      const haystack = [
        shop.name_ja,
        shop.name_en,
        getShopGroupName(shop, language),
        getShopDescription(shop, language),
        shop.area,
        shop.address_ja,
        shop.address_en,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return list.sort((a, b) => {
      if (sortBy === 'name') {
        return collator.compare(getShopName(a, language), getShopName(b, language));
      }
      if (sortBy === 'group') {
        return (
          collator.compare(getShopGroupName(a, language), getShopGroupName(b, language)) ||
          collator.compare(getShopName(a, language), getShopName(b, language))
        );
      }
      return (
        featuredScore(b) - featuredScore(a) ||
        collator.compare(getShopName(a, language), getShopName(b, language))
      );
    });
  }, [shops, query, groupFilter, photosOnly, sortBy, language]);

  const selected = useMemo(
    () => filtered.find((shop) => shop.id === selectedShopId) || null,
    [filtered, selectedShopId]
  );

  const picks = useMemo(() => {
    const withImages = filtered.filter((shop) => getShopPrimaryImage(shop));
    const pool = withImages.length >= 3 ? withImages : filtered;
    return pool.slice(0, 3);
  }, [filtered]);

  const activeGroup = groupFilter === 'all' ? null : groups.find((group) => group.id === groupFilter) || null;

  const stats = useMemo(() => {
    const withPhotos = shops.filter((shop) => getShopPrimaryImage(shop)).length;
    return { total: shops.length, groups: groups.length, withPhotos };
  }, [shops, groups]);

  const scrollToMap = () => {
    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectShop = (id: string) => {
    setSelectedShopId(id);
    setHoveredShopId(null);
  };

  const focusShop = (id: string) => {
    setSelectedShopId(id);
    setHoveredShopId(null);
    requestAnimationFrame(scrollToMap);
  };

  const surprise = () => {
    const pool = filtered.length > 0 ? filtered : shops;
    if (pool.length === 0) return;
    const rich = pool.filter((shop) => getShopPrimaryImage(shop) && getShopDescription(shop, language));
    const candidates = rich.length > 0 ? rich : pool;
    const shop = candidates[Math.floor(Math.random() * candidates.length)];
    focusShop(shop.id);
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setVisibleCount(12);
  };

  const changeGroup = (id: string) => {
    setGroupFilter(id);
    setSelectedShopId(null);
    setHoveredShopId(null);
    setVisibleCount(12);
  };

  const changePhotosOnly = (value: boolean) => {
    setPhotosOnly(value);
    setSelectedShopId(null);
    setHoveredShopId(null);
    setVisibleCount(12);
  };

  const changeSort = (value: SortKey) => {
    setSortBy(value);
    setVisibleCount(12);
  };

  const resetFilters = () => {
    setQuery('');
    setGroupFilter('all');
    setPhotosOnly(false);
    setSortBy('featured');
    setSelectedShopId(null);
    setHoveredShopId(null);
    setVisibleCount(12);
  };

  const hasFilters = query.trim() !== '' || groupFilter !== 'all' || photosOnly;
  const visibleShops = filtered.slice(0, visibleCount);

  return (
    <main className="min-h-screen bg-background text-foreground pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-accent transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          {tx(language, 'ホームに戻る', 'Back to Home')}
        </Link>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-accent uppercase tracking-[0.18em]">
                    {tx(language, '歌舞伎町ディスカバリーマップ', 'Kabukicho discovery map')}
                  </p>
                  <h1 className="text-3xl sm:text-4xl font-black font-serif">
                    {tx(language, '歌舞伎町ホストクラブマップ', 'Kabukicho Host Club Map')}
                  </h1>
                </div>
              </div>
              <p className="text-zinc-500 max-w-2xl leading-relaxed">
                {tx(
                  language,
                  'マップのピンやクラスターをタップして、ホストクラブの雰囲気・グループ・初回料金まで確認。グループで絞り込んだり、まだ知らないお店に出会おう。',
                  'Tap map clusters and pins to preview each club’s vibe, group, and first-visit pricing. Filter by host group or let the map inspire your next night out.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={surprise}
                disabled={loading || shops.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                <Dices className="w-4 h-4" />
                {tx(language, 'インスパイアして！', 'Surprise me')}
              </button>
              <a
                href="#discover"
                className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-card-bg px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:border-accent/40 hover:text-accent transition-colors"
              >
                <Compass className="w-4 h-4" />
                {tx(language, '一覧から探す', 'Explore list')}
              </a>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5">
          {[
            { label: tx(language, '店舗', 'Clubs'), value: stats.total, icon: Store },
            { label: tx(language, 'グループ', 'Groups'), value: stats.groups, icon: Building2 },
            { label: tx(language, '写真あり', 'With photos'), value: stats.withPhotos, icon: Camera },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-card-border bg-card-bg p-3 sm:p-4">
              <stat.icon className="w-4 h-4 text-accent mb-2" />
              <p className="text-2xl font-black font-serif">{loading ? '—' : stat.value}</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-500 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-card-border bg-card-bg p-3 sm:p-4 mb-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-2.5">
            <label className="flex-1 flex items-center gap-2 rounded-xl border border-card-border bg-background px-3 py-2.5">
              <Search className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                placeholder={tx(language, '店名・グループ・雰囲気・住所で検索', 'Search by club, group, vibe, or address')}
                className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-500"
              />
              {query && (
                <button type="button" onClick={() => changeQuery('')} className="text-zinc-500 hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
            </label>
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(event) => changeSort(event.target.value as SortKey)}
                aria-label={tx(language, '並び替え', 'Sort clubs')}
                className="flex-1 lg:w-44 rounded-xl border border-card-border bg-background px-3 py-2.5 text-sm outline-none"
              >
                <option value="featured">{tx(language, 'おすすめ順', 'Featured')}</option>
                <option value="name">{tx(language, '名前順', 'Name')}</option>
                <option value="group">{tx(language, 'グループ順', 'Group')}</option>
              </select>
              <button
                type="button"
                onClick={() => changePhotosOnly(!photosOnly)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold border transition-colors ${
                  photosOnly
                    ? 'bg-accent text-white border-accent'
                    : 'border-card-border bg-background text-zinc-400 hover:text-foreground'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">{tx(language, '写真あり', 'Photos')}</span>
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500">
              {loading ? tx(language, '読み込み中...', 'Loading...') : `${filtered.length} / ${shops.length}`}
            </span>
            {hasFilters && (
              <button type="button" onClick={resetFilters} className="text-xs text-accent hover:underline">
                {tx(language, '条件をリセット', 'Reset filters')}
              </button>
            )}
          </div>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500">
              {tx(language, 'ホストグループで絞り込む', 'Filter by host group')}
            </p>
            <p className="text-[11px] text-zinc-500">
              {tx(language, 'グループをタップ', 'Tap a group')}
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => changeGroup('all')}
              className={`flex min-w-[150px] sm:min-w-0 items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                groupFilter === 'all'
                  ? 'border-accent bg-accent/10 text-foreground'
                  : 'border-card-border bg-card-bg text-zinc-400 hover:border-accent/40 hover:text-foreground'
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Compass className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold truncate">{tx(language, 'すべて', 'All groups')}</span>
                <span className="block text-[10px] text-zinc-500">{stats.total} {tx(language, '店舗', 'clubs')}</span>
              </span>
            </button>

            {groups.map((group) => {
              const active = groupFilter === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => changeGroup(group.id)}
                  className={`flex min-w-[190px] sm:min-w-0 items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-accent bg-accent/10 text-foreground'
                      : 'border-card-border bg-card-bg text-zinc-400 hover:border-accent/40 hover:text-foreground'
                  }`}
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl"
                    style={{ background: `linear-gradient(135deg, ${group.style.from}, ${group.style.to})` }}
                  >
                    {group.logo ? (
                      <img
                        src={group.logo}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-sm font-black text-white">{group.name.slice(0, 1)}</span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold truncate">{group.name}</span>
                    <span className="block text-[10px] text-zinc-500">
                      {group.count} {tx(language, '店舗', 'clubs')}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence>
          {activeGroup && (
            <motion.div
              key={activeGroup.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-5"
            >
              <div className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-card-border bg-card-bg p-4 sm:p-5">
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl"
                    style={{ background: `linear-gradient(135deg, ${activeGroup.style.from}, ${activeGroup.style.to})` }}
                  >
                    {activeGroup.logo ? (
                      <img
                        src={activeGroup.logo}
                        alt=""
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Building2 className="w-6 h-6 text-white" />
                    )}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
                      {tx(language, 'ホストグループ', 'Host group')}
                    </p>
                    <h2 className="text-xl font-black font-serif leading-tight">{activeGroup.name}</h2>
                    <p className="text-[11px] text-zinc-500">
                      {activeGroup.count} {tx(language, '店舗', 'clubs')}
                    </p>
                  </div>
                </div>
                {activeGroup.description && (
                  <p className="flex-1 text-sm text-zinc-500 leading-relaxed line-clamp-3">
                    {activeGroup.description}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => changeGroup('all')}
                  className="self-start sm:self-center shrink-0 rounded-xl border border-card-border bg-background px-3 py-2 text-xs font-semibold text-zinc-400 hover:border-accent/40 hover:text-accent transition-colors"
                >
                  {tx(language, 'すべて表示', 'View all')}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={mapSectionRef} className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-5 mb-10 scroll-mt-24">
          <div className="rounded-3xl overflow-hidden border border-card-border bg-card-bg shadow-lg h-[460px] sm:h-[540px] lg:h-[680px] lg:sticky lg:top-20 lg:self-start">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-zinc-500">{tx(language, '店舗データを読み込み中...', 'Loading clubs...')}</p>
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="h-full flex items-center justify-center p-6">
                <div className="text-center max-w-xs">
                  <Compass className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                  <p className="font-semibold">{tx(language, '条件に合う店舗がありません', 'No clubs match your filters')}</p>
                  <p className="text-sm text-zinc-500 mt-1">
                    {tx(language, '検索語やグループを変えてみてください。', 'Try another group or search term.')}
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                  >
                    {tx(language, '条件をリセット', 'Reset filters')}
                  </button>
                </div>
              </div>
            ) : (
              <ClubMap
                shops={filtered}
                language={language}
                selectedShopId={selected?.id ?? null}
                hoveredShopId={hoveredShopId}
                onSelectShop={selectShop}
              />
            )}
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {selected ? (
                <SelectedClubPanel
                  key={selected.id}
                  shop={selected}
                  language={language}
                  onSurprise={surprise}
                />
              ) : (
                <EmptyDiscoverPanel
                  key="empty"
                  picks={picks}
                  language={language}
                  onSurprise={surprise}
                  onSelect={focusShop}
                  onHover={setHoveredShopId}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        <section id="discover" className="scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                {tx(language, 'ディスカバー', 'Discover')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-black font-serif">
                {tx(language, '気になるクラブを、もっと知る。', 'Get to know the clubs.')}
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                {tx(
                  language,
                  '写真と特色を眺めて、マップで場所を確認。カードをタップすると地図がその店に飛びます。',
                  'Browse photos and signatures, then tap a card to fly straight to it on the map.'
                )}
              </p>
            </div>
            <p className="text-xs text-zinc-500 shrink-0">
              {tx(language, `${visibleShops.length} / ${filtered.length} 件表示`, `Showing ${visibleShops.length} of ${filtered.length}`)}
            </p>
          </div>

          {filtered.length === 0 && !loading ? (
            <div className="rounded-3xl border border-card-border bg-card-bg p-10 text-center">
              <p className="text-sm text-zinc-400">
                {tx(language, '条件に合うクラブが見つかりませんでした。', 'No clubs match your filters.')}
              </p>
              <button type="button" onClick={resetFilters} className="mt-3 text-sm text-accent hover:underline">
                {tx(language, '条件をリセット', 'Reset filters')}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {visibleShops.map((shop) => (
                  <DiscoveryCard
                    key={shop.id}
                    shop={shop}
                    language={language}
                    active={selectedShopId === shop.id}
                    onSelect={focusShop}
                    onHover={setHoveredShopId}
                  />
                ))}
              </div>
              {visibleCount < filtered.length && (
                <div className="flex justify-center mt-6">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + 12)}
                    className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-card-bg px-5 py-2.5 text-sm font-semibold text-zinc-300 hover:border-accent/40 hover:text-accent transition-colors"
                  >
                    {tx(language, 'もっと見る', 'Load more clubs')}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <p className="mt-6 text-[11px] text-zinc-600">
          {tx(
            language,
            '地図データ: OpenFreeMap / OpenStreetMap contributors。位置情報は店舗登録データに基づきます。',
            'Map data: OpenFreeMap / OpenStreetMap contributors. Locations are based on registered shop data.'
          )}
        </p>
      </div>
    </main>
  );
}
