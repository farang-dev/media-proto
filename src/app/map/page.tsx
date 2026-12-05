'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ArrowLeft, Navigation, Store, LocateFixed, SlidersHorizontal, Search, Sparkles, Building2, ChevronRight, X } from 'lucide-react';
import Link from 'next/link';
import * as maplibregl from 'maplibre-gl';
import type { Map as MlMap, Marker as MlMarker, Popup as MlPopup } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Shop, getShopsWithCoordinates } from '@/lib/db';
import { useLanguage } from '@/lib/LanguageContext';
import { getEnglishName, getEnglishAddress, getGoogleMapsUrl } from '@/lib/japanese';

const KABUKICHO_CENTER = { lat: 35.6945, lng: 139.7034 };

function isKabukichoShop(shop: Shop) {
  const hay = `${shop.area || ''} ${shop.address_ja || ''} ${shop.address_en || ''}`;
  return hay.includes('歌舞伎') || hay.toLowerCase().includes('kabukicho') || hay.toLowerCase().includes('shinjuku');
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shopName(shop: Shop, language: string) {
  return language === 'ja' ? shop.name_ja : getEnglishName(shop.name_ja, shop.name_en);
}

function shopAddress(shop: Shop, language: string) {
  return language === 'ja'
    ? (shop.address_ja || '')
    : (shop.address_en || getEnglishAddress(shop.address_ja) || shop.address_ja || '');
}

function MapView({
  shops,
  language,
  selectedShopId,
  onSelectShop,
}: {
  shops: Shop[];
  language: string;
  selectedShopId: string | null;
  onSelectShop: (id: string) => void;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<MlMap | null>(null);
  const markersRef = useRef<MlMarker[]>([]);
  const popupRef = useRef<MlPopup | null>(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    let cancelled = false;

    const map = new maplibregl.Map({
      container: mapRef.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [KABUKICHO_CENTER.lng, KABUKICHO_CENTER.lat],
      zoom: 15.5,
      pitch: 35,
      attributionControl: false,
      cooperativeGestures: true,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    map.addControl(
      new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: false }),
      'top-right'
    );

    map.on('load', () => {
      if (cancelled) return;
      map.resize();
      setMapReady(true);
    });
    map.on('error', () => {
      // keep map instance; style errors can be transient
    });

    mapInstanceRef.current = map;
    popupRef.current = new maplibregl.Popup({ offset: 18, closeButton: false, maxWidth: '280px' });

    const onResize = () => map.resize();
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      popupRef.current?.remove();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    shops.forEach((shop) => {
      if (!shop.latitude || !shop.longitude) return;

      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', shop.name_ja);
      el.style.cssText = [
        'width:28px',
        'height:28px',
        'border-radius:999px',
        'background:linear-gradient(135deg,#A868D8,#E0A96D)',
        'border:2px solid rgba(255,255,255,0.95)',
        'box-shadow:0 6px 16px rgba(0,0,0,0.35)',
        'cursor:pointer',
        'padding:0',
        'display:block',
      ].join(';');
      el.innerHTML = '<span style="display:block;color:white;font-size:12px;font-weight:800;line-height:24px;text-align:center;">★</span>';

      el.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        onSelectShop(shop.id);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([shop.longitude, shop.latitude])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [shops, mapReady, onSelectShop]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return;
    const selected = shops.find((s) => s.id === selectedShopId);
    if (!selected?.latitude || !selected?.longitude) return;

    map.flyTo({ center: [selected.longitude, selected.latitude], zoom: 16.4, duration: 900, essential: true });
    const name = shopName(selected, language);
    const address = shopAddress(selected, language);
    popupRef.current
      ?.setLngLat([selected.longitude, selected.latitude])
      .setHTML(
        `<div style="font-family:system-ui,-apple-system,sans-serif;padding:4px 2px;max-width:240px">
          <div style="font-weight:800;font-size:13px;color:#1f2937;line-height:1.3">${escapeHtml(name)}</div>
          ${address ? `<div style="font-size:11px;color:#6b7280;margin-top:4px;line-height:1.35">${escapeHtml(address)}</div>` : ''}
          <div style="font-size:10px;color:#A868D8;margin-top:6px;font-weight:700">${language === 'ja' ? 'クリックで詳細表示' : 'Selected on list'}</div>
        </div>`
      )
      .addTo(map);
  }, [selectedShopId, shops, mapReady, language]);

  return (
    <div className="relative h-full w-full min-h-[420px]">
      <div ref={mapRef} className="absolute inset-0" />
      {!mapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f3eee8]">
          <div className="text-center">
            <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-zinc-500">{language === 'ja' ? 'マップを読み込み中...' : 'Loading map...'}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MapPage() {
  const { language } = useLanguage();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [kabukichoOnly, setKabukichoOnly] = useState(true);
  const [sortBy, setSortBy] = useState<'featured' | 'name'>('featured');

  useEffect(() => {
    getShopsWithCoordinates().then((data) => {
      const valid = data.filter((s) => s.latitude && s.longitude);
      setShops(valid);
      const first = valid.find(isKabukichoShop) || valid[0];
      if (first) setSelectedShopId(first.id);
      setLoading(false);
    });
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of shops) {
      if (s.group?.id) map.set(s.group.id, language === 'ja' ? s.group.name_ja : getEnglishName(s.group.name_ja, s.group.name_en));
    }
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [shops, language]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = shops.filter((s) => {
      if (kabukichoOnly && !isKabukichoShop(s)) return false;
      if (groupFilter !== 'all' && s.group?.id !== groupFilter) return false;
      if (!q) return true;
      const name = `${s.name_ja} ${s.name_en || ''} ${s.group?.name_ja || ''} ${s.group?.name_en || ''}`.toLowerCase();
      const area = `${s.area || ''} ${s.address_ja || ''} ${s.address_en || ''}`.toLowerCase();
      return name.includes(q) || area.includes(q);
    });
    if (sortBy === 'name') {
      list = [...list].sort((a, b) => shopName(a, language).localeCompare(shopName(b, language), language === 'ja' ? 'ja' : 'en'));
    }
    return list;
  }, [shops, query, groupFilter, kabukichoOnly, sortBy, language]);

  const selected = filtered.find((s) => s.id === selectedShopId) || shops.find((s) => s.id === selectedShopId) || filtered[0] || null;

  useEffect(() => {
    if (!selectedShopId && filtered[0]) setSelectedShopId(filtered[0].id);
    if (selectedShopId && filtered.length > 0 && !filtered.some((s) => s.id === selectedShopId)) {
      setSelectedShopId(filtered[0].id);
    }
  }, [filtered, selectedShopId]);

  const stats = useMemo(() => {
    const kabukichoCount = shops.filter(isKabukichoShop).length;
    const groupCount = new Set(shops.map((s) => s.group?.id).filter(Boolean)).size;
    return { total: shops.length, kabukichoCount, groupCount };
  }, [shops]);

  const t = {
    title: language === 'ja' ? '歌舞伎町ホストクラブマップ' : 'Kabukicho Host Club Map',
    subtitle: language === 'ja'
      ? 'エリア・グループ・店名で探して、気になるホストクラブを地図から見つけよう。'
      : 'Discover host clubs on an interactive map. Filter by group, search by name, and explore each club.',
    back: language === 'ja' ? 'ホームに戻る' : 'Back to Home',
    search: language === 'ja' ? '店名・グループ・住所で検索' : 'Search by club, group, or address',
    allGroups: language === 'ja' ? 'すべてのグループ' : 'All groups',
    kabukichoOnly: language === 'ja' ? '歌舞伎町エリア中心' : 'Kabukicho area focus',
    featured: language === 'ja' ? 'おすすめ順' : 'Featured',
    byName: language === 'ja' ? '名前順' : 'Name',
    clubs: language === 'ja' ? '店舗' : 'Clubs',
    groups: language === 'ja' ? 'グループ' : 'Groups',
    area: language === 'ja' ? '歌舞伎町' : 'Kabukicho',
    open: language === 'ja' ? '店舗ページを見る' : 'View club page',
    directions: language === 'ja' ? '経路' : 'Directions',
    noResult: language === 'ja' ? '条件に合う店舗が見つかりませんでした。' : 'No clubs match your filters.',
    reset: language === 'ja' ? '条件をリセット' : 'Reset filters',
    pick: language === 'ja' ? '気になるクラブを選ぶ' : 'Pick a club',
    pickDesc: language === 'ja' ? 'マップのピンまたは一覧から選ぶと詳細が表示されます。' : 'Select a pin or list item to see details.',
    loading: language === 'ja' ? '店舗データを読み込み中...' : 'Loading clubs...',
  };

  return (
    <main className="min-h-screen bg-background text-foreground pb-12">
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-accent transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          {t.back}
        </Link>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-accent uppercase tracking-[0.18em]">Discover Clubs</p>
              <h1 className="text-3xl sm:text-4xl font-black font-serif">{t.title}</h1>
            </div>
          </div>
          <p className="text-zinc-500 max-w-2xl">{t.subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: t.clubs, value: stats.total, icon: Store },
            { label: t.groups, value: stats.groupCount, icon: Building2 },
            { label: t.area, value: stats.kabukichoCount, icon: Sparkles },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-card-border bg-card-bg p-4">
              <s.icon className="w-4 h-4 text-accent mb-2" />
              <p className="text-2xl font-black font-serif">{loading ? '—' : s.value}</p>
              <p className="text-[11px] text-zinc-500 uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-card-border bg-card-bg p-4 mb-5 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3">
            <label className="flex-1 flex items-center gap-2 rounded-xl border border-card-border bg-background px-3 py-2.5">
              <Search className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.search}
                className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-500"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} className="text-zinc-500 hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
            </label>
            <div className="flex gap-2">
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                className="flex-1 lg:w-56 rounded-xl border border-card-border bg-background px-3 py-2.5 text-sm outline-none"
              >
                <option value="all">{t.allGroups}</option>
                {groups.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'name')}
                className="rounded-xl border border-card-border bg-background px-3 py-2.5 text-sm outline-none"
              >
                <option value="featured">{t.featured}</option>
                <option value="name">{t.byName}</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setKabukichoOnly((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${kabukichoOnly ? 'bg-accent text-white border-accent' : 'border-card-border text-zinc-400 hover:text-foreground'}`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {t.kabukichoOnly}
            </button>
            <span className="text-xs text-zinc-500">{filtered.length} / {shops.length}</span>
            {(query || groupFilter !== 'all' || !kabukichoOnly) && (
              <button
                type="button"
                onClick={() => { setQuery(''); setGroupFilter('all'); setKabukichoOnly(true); }}
                className="text-xs text-accent hover:underline"
              >
                {t.reset}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-5">
          <div className="rounded-3xl overflow-hidden border border-card-border bg-card-bg shadow-lg min-h-[420px] lg:min-h-[680px]">
            {loading ? (
              <div className="h-[420px] lg:h-[680px] flex items-center justify-center">
                <div className="text-center">
                  <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-zinc-500">{t.loading}</p>
                </div>
              </div>
            ) : (
              <div className="h-[420px] lg:h-[680px]">
                <MapView shops={filtered} language={language} selectedShopId={selected?.id || null} onSelectShop={setSelectedShopId} />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="rounded-3xl border border-accent/20 bg-gradient-to-b from-accent/10 to-card-bg p-5"
                >
                  <p className="text-[10px] font-semibold text-accent uppercase tracking-[0.18em] mb-2">{t.pick}</p>
                  <h2 className="text-2xl font-black font-serif leading-tight">{shopName(selected, language)}</h2>
                  <p className="text-sm text-zinc-400 mt-1">{selected.group ? (language === 'ja' ? selected.group.name_ja : getEnglishName(selected.group.name_ja, selected.group.name_en)) : (selected.area || 'Kabukicho')}</p>
                  {shopAddress(selected, language) && (
                    <p className="text-sm text-zinc-500 mt-3 flex gap-2">
                      <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                      <span>{shopAddress(selected, language)}</span>
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <Link href={`/shop/${selected.id}`} className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity">
                      {t.open}
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                    {selected.address_ja && (
                      <a
                        href={getGoogleMapsUrl(selected.address_ja, selected.name_ja)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-background px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:border-accent/40 hover:text-accent transition-colors"
                      >
                        <Navigation className="w-4 h-4" />
                        {t.directions}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const el = document.querySelector(`[data-shop-id="${selected.id}"]`);
                        el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-background px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:border-accent/40 hover:text-accent transition-colors"
                    >
                      <LocateFixed className="w-4 h-4" />
                      {language === 'ja' ? '一覧で位置を見る' : 'Locate in list'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="rounded-3xl border border-card-border bg-card-bg p-5">
                  <p className="font-semibold">{t.pick}</p>
                  <p className="text-sm text-zinc-500 mt-1">{t.pickDesc}</p>
                </div>
              )}
            </AnimatePresence>

            <div className="rounded-3xl border border-card-border bg-card-bg overflow-hidden">
              <div className="px-4 py-3 border-b border-card-border flex items-center justify-between">
                <p className="text-sm font-semibold">{language === 'ja' ? 'クラブ一覧' : 'Club list'}</p>
                <p className="text-xs text-zinc-500">{filtered.length}</p>
              </div>
              <div className="max-h-[420px] lg:max-h-[460px] overflow-y-auto divide-y divide-card-border/60">
                {filtered.length === 0 && !loading ? (
                  <div className="p-6 text-center">
                    <p className="text-sm text-zinc-400">{t.noResult}</p>
                    <button type="button" onClick={() => { setQuery(''); setGroupFilter('all'); setKabukichoOnly(false); }} className="mt-3 text-sm text-accent hover:underline">{t.reset}</button>
                  </div>
                ) : (
                  filtered.map((shop) => {
                    const active = selected?.id === shop.id;
                    return (
                      <button
                        key={shop.id}
                        data-shop-id={shop.id}
                        type="button"
                        onClick={() => setSelectedShopId(shop.id)}
                        className={`w-full text-left px-4 py-3 transition-colors ${active ? 'bg-accent/10' : 'hover:bg-white/[0.03]'}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className={`text-sm font-semibold truncate ${active ? 'text-accent' : 'text-foreground'}`}>{shopName(shop, language)}</p>
                            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                              {shop.group ? (language === 'ja' ? shop.group.name_ja : getEnglishName(shop.group.name_ja, shop.group.name_en)) : (shop.area || 'Kabukicho')}
                            </p>
                            {shopAddress(shop, language) && <p className="text-[11px] text-zinc-600 truncate mt-1">{shopAddress(shop, language)}</p>}
                          </div>
                          <ChevronRight className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-accent' : 'text-zinc-600'}`} />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-[11px] text-zinc-600">
          {language === 'ja'
            ? '地図データ: OpenFreeMap / OpenStreetMap contributors。位置情報は店舗登録データに基づきます。'
            : 'Map data: OpenFreeMap / OpenStreetMap contributors. Locations are based on registered shop data.'}
        </p>
      </div>
    </main>
  );
}
