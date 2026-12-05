'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowLeft, Navigation, Store, LocateFixed, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import * as maplibregl from 'maplibre-gl';
import type { Map as MlMap, Marker as MlMarker, Popup as MlPopup } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Shop, getShopsWithCoordinates } from '@/lib/db';
import { useLanguage } from '@/lib/LanguageContext';
import { getEnglishName, getEnglishAddress, getGoogleMapsUrl } from '@/lib/japanese';

const KABUKICHO_CENTER = { lat: 35.6938, lng: 139.7034 };

function isKabukichoShop(shop: Shop) {
  const hay = `${shop.area || ''} ${shop.address_ja || ''} ${shop.address_en || ''}`;
  return hay.includes('歌舞伎') || hay.toLowerCase().includes('kabukicho');
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

    (async () => {
      if (cancelled || !mapRef.current) return;

      const map = new maplibregl.Map({
        container: mapRef.current,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: [KABUKICHO_CENTER.lng, KABUKICHO_CENTER.lat],
        zoom: 15.2,
        pitch: 45,
        bearing: -10,
        attributionControl: false,
      });

      map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
      map.addControl(
        new maplibregl.GeolocateControl({
          positionOptions: { enableHighAccuracy: true },
          trackUserLocation: false,
        }),
        'top-right'
      );

      map.on('load', () => {
        map.resize();
        setMapReady(true);
      });

      mapInstanceRef.current = map;
      popupRef.current = new maplibregl.Popup({ offset: 18, closeButton: false, maxWidth: '280px' });
    })();

    return () => {
      cancelled = true;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      popupRef.current?.remove();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return;

    (async () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      for (const shop of shops) {
        if (!shop.latitude || !shop.longitude) continue;

        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'kabuki-map-marker';
        el.style.cssText = [
          'width:30px',
          'height:30px',
          'border-radius:50% 50% 50% 0',
          'transform:rotate(-45deg)',
          'background:linear-gradient(135deg,#A868D8,#E0A96D)',
          'border:2px solid rgba(255,255,255,0.95)',
          'box-shadow:0 6px 16px rgba(0,0,0,0.35)',
          'cursor:pointer',
          'padding:0',
        ].join(';');
        el.innerHTML = '<span style="display:block;transform:rotate(45deg);color:white;font-size:12px;font-weight:800;line-height:26px;text-align:center;">★</span>';

        const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat([shop.longitude, shop.latitude])
          .addTo(map);

        el.addEventListener('click', () => {
          onSelectShop(shop.id);
          const shopName = language === 'ja' ? shop.name_ja : getEnglishName(shop.name_ja, shop.name_en);
          const groupName = shop.group
            ? (language === 'ja' ? (shop.group.name_ja || shop.group_name || '') : getEnglishName(shop.group.name_ja, shop.group.name_en))
            : (shop.group_name || '');
          const address = language === 'ja' ? (shop.address_ja || '') : getEnglishAddress(shop.address_ja);
          const mapsUrl = getGoogleMapsUrl(shop.name_ja, shop.address_ja);

          popupRef.current
            ?.setLngLat([shop.longitude!, shop.latitude!])
            .setHTML(`
              <div style="min-width:190px;font-family:system-ui,-apple-system,sans-serif;">
                <div style="font-weight:800;font-size:14px;margin-bottom:4px;color:#1a1a2e;">${escapeHtml(shopName)}</div>
                ${groupName ? `<div style="font-size:11px;color:#888;margin-bottom:4px;">${escapeHtml(groupName)}</div>` : ''}
                ${address ? `<div style="font-size:11px;color:#666;margin-bottom:8px;line-height:1.35;">${escapeHtml(address)}</div>` : ''}
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <a href="/clubs/${shop.id}" style="display:inline-flex;align-items:center;background:#1a1a2e;color:white;padding:6px 10px;border-radius:8px;text-decoration:none;font-size:11px;font-weight:700;">Open</a>
                  <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;background:#A868D8;color:white;padding:6px 10px;border-radius:8px;text-decoration:none;font-size:11px;font-weight:700;">Navigate</a>
                </div>
              </div>
            `)
            .addTo(map);

          map.easeTo({
            center: [shop.longitude!, shop.latitude!],
            zoom: Math.max(map.getZoom(), 16.5),
            duration: 700,
            essential: true,
          });
        });

        markersRef.current.push(marker);
      }
    })();
  }, [shops, language, onSelectShop, mapReady]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedShopId) return;
    const shop = shops.find((s) => s.id === selectedShopId);
    if (!shop?.latitude || !shop?.longitude) return;
    map.easeTo({ center: [shop.longitude, shop.latitude], zoom: Math.max(map.getZoom(), 16.5), duration: 700, essential: true });
  }, [selectedShopId, shops]);

  return <div ref={mapRef} className="w-full h-full" />;
}

export default function MapPage() {
  const { language } = useLanguage();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [kabukichoOnly, setKabukichoOnly] = useState(true);
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);

  useEffect(() => {
    getShopsWithCoordinates().then((data) => {
      setShops(data);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shops.filter((shop) => {
      if (kabukichoOnly && !isKabukichoShop(shop)) return false;
      if (!q) return true;
      const name = `${shop.name_ja || ''} ${shop.name_en || ''}`.toLowerCase();
      const group = `${shop.group?.name_ja || ''} ${shop.group?.name_en || ''} ${shop.group_name || ''}`.toLowerCase();
      const address = `${shop.address_ja || ''} ${shop.address_en || ''}`.toLowerCase();
      return name.includes(q) || group.includes(q) || address.includes(q);
    });
  }, [shops, query, kabukichoOnly]);

  const selectedShop = useMemo(() => filtered.find((s) => s.id === selectedShopId) || null, [filtered, selectedShopId]);

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-background" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-accent transition-colors mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            {language === 'ja' ? 'トップに戻る' : 'Back'}
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-4">
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest mb-4 border border-accent/20">
              <MapPin className="w-3.5 h-3.5" />
              {language === 'ja' ? '歌舞伎町ホストクラブマップ' : 'Kabukicho Host Club Map'}
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-serif text-foreground mb-3">
              {language === 'ja' ? 'ホストクラブマップ' : 'Host Club Map'}
            </h1>
            <p className="text-zinc-400 max-w-xl mx-auto text-sm leading-relaxed">
              {language === 'ja'
                ? 'OpenFreeMapで歌舞伎町のホストクラブを探索。店舗を選ぶと場所に移動し、Googleマップでナビできます。'
                : 'Explore Kabukicho host clubs on an interactive OpenFreeMap. Select a club to fly to it and navigate via Google Maps.'}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={language === 'ja' ? '店名・グループ・住所で検索' : 'Search by club, group, or address'}
                className="w-full rounded-xl border border-card-border bg-card-bg pl-9 pr-3 py-2.5 text-sm text-foreground placeholder:text-zinc-500 focus:outline-none focus:border-accent/50"
              />
            </div>
            <button
              type="button"
              onClick={() => setKabukichoOnly((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                kabukichoOnly
                  ? 'border-accent/40 bg-accent/10 text-accent'
                  : 'border-card-border bg-card-bg text-zinc-400 hover:text-foreground'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {language === 'ja' ? '歌舞伎町のみ' : 'Kabukicho only'}
            </button>
          </div>
          <div className="text-xs text-zinc-500">
            {language === 'ja' ? `${filtered.length} / ${shops.length} 店舗` : `${filtered.length} / ${shops.length} shops`}
          </div>
        </div>

        {loading && (
          <div className="aspect-[16/10] rounded-2xl bg-card-bg border border-card-border animate-pulse flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 mx-auto mb-3 text-zinc-700 animate-bounce" />
              <p className="text-sm text-zinc-500">{language === 'ja' ? 'マップを読み込み中...' : 'Loading map...'}</p>
            </div>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="aspect-[16/10] rounded-2xl bg-card-bg border border-card-border flex items-center justify-center">
            <div className="text-center px-6">
              <MapPin className="w-12 h-12 mx-auto mb-4 text-zinc-700" />
              <p className="text-zinc-500 mb-2">{language === 'ja' ? '該当する店舗がありません。' : 'No matching clubs found.'}</p>
              <button type="button" onClick={() => { setQuery(''); setKabukichoOnly(false); }} className="text-xs text-accent hover:underline">
                {language === 'ja' ? 'フィルターをクリア' : 'Clear filters'}
              </button>
            </div>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="aspect-[4/5] sm:aspect-[16/10] rounded-2xl overflow-hidden border border-card-border bg-[#e9eef3] min-h-[420px]">
              <MapView
                shops={filtered}
                language={language}
                selectedShopId={selectedShopId}
                onSelectShop={setSelectedShopId}
              />
            </div>

            <div className="rounded-2xl border border-card-border bg-card-bg overflow-hidden min-h-[420px]">
              <div className="px-4 py-3 border-b border-card-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-accent" />
                  <h2 className="text-sm font-bold text-foreground">{language === 'ja' ? '店舗一覧' : 'Clubs'}</h2>
                </div>
                {selectedShop && (
                  <button
                    type="button"
                    onClick={() => setSelectedShopId(null)}
                    className="text-[11px] text-zinc-500 hover:text-accent"
                  >
                    {language === 'ja' ? '選択解除' : 'Clear'}
                  </button>
                )}
              </div>
              <div className="max-h-[520px] overflow-y-auto divide-y divide-card-border">
                {filtered.map((shop) => {
                  const name = language === 'ja' ? shop.name_ja : getEnglishName(shop.name_ja, shop.name_en);
                  const address = language === 'ja' ? (shop.address_ja || '') : getEnglishAddress(shop.address_ja);
                  const groupName = shop.group
                    ? (language === 'ja' ? (shop.group.name_ja || shop.group_name || '') : getEnglishName(shop.group.name_ja, shop.group.name_en))
                    : (shop.group_name || '');
                  const active = selectedShopId === shop.id;
                  const mapsUrl = getGoogleMapsUrl(shop.name_ja, shop.address_ja);
                  return (
                    <div key={shop.id} className={`p-3 transition-colors ${active ? 'bg-accent/8' : 'hover:bg-background/60'}`}>
                      <button type="button" onClick={() => setSelectedShopId(shop.id)} className="w-full text-left">
                        <div className="flex items-start gap-3">
                          <div className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? 'bg-accent text-background' : 'bg-accent/10 text-accent'}`}>
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-bold truncate ${active ? 'text-accent' : 'text-foreground'}`}>{name}</p>
                            {groupName && <p className="text-[10px] text-zinc-500 truncate">{groupName}</p>}
                            {address && <p className="text-[10px] text-zinc-500 truncate mt-0.5">{address}</p>}
                          </div>
                          <LocateFixed className={`w-3.5 h-3.5 shrink-0 mt-1 ${active ? 'text-accent' : 'text-zinc-600'}`} />
                        </div>
                      </button>
                      <div className="mt-2 pl-11 flex items-center gap-3">
                        <Link href={`/clubs/${shop.id}`} className="text-[11px] font-semibold text-accent hover:underline">
                          {language === 'ja' ? '詳細' : 'Details'}
                        </Link>
                        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-accent">
                          <Navigation className="w-3 h-3" />
                          {language === 'ja' ? 'ナビ' : 'Navigate'}
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </section>
    </div>
  );
}
