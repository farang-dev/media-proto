'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { GeoJSONSource, Map as MlMap, MapLayerMouseEvent, Popup as MlPopup } from 'maplibre-gl';
import type { FeatureCollection, Point } from 'geojson';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Shop } from '@/lib/db';
import {
  getGroupStyle,
  getShopDescription,
  getShopGroupName,
  getShopName,
  getShopPrimaryImage,
  shopsToGeoJSON,
  type ShopPointProperties,
} from '@/lib/shopMap';

const KABUKICHO_CENTER = { lat: 35.6945, lng: 139.7038 };

const SHOPS_SOURCE = 'map-shops';
const SELECTED_SOURCE = 'map-selected';
const HOVER_SOURCE = 'map-hover';

const CLUSTER_LAYER = 'map-cluster';
const CLUSTER_COUNT_LAYER = 'map-cluster-count';
const POINT_LAYER = 'map-point';
const SELECTED_HALO_LAYER = 'map-selected-halo';
const SELECTED_POINT_LAYER = 'map-selected-point';
const HOVER_HALO_LAYER = 'map-hover-halo';

type SimplePointProps = { color: string };

const EMPTY_POINTS: FeatureCollection<Point, SimplePointProps> = {
  type: 'FeatureCollection',
  features: [],
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pointCollection(shop: Shop | undefined): FeatureCollection<Point, SimplePointProps> {
  if (!shop || typeof shop.latitude !== 'number' || typeof shop.longitude !== 'number') {
    return EMPTY_POINTS;
  }
  const style = getGroupStyle(shop.group?.name_ja || shop.group?.name_en || shop.group_name);
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [shop.longitude, shop.latitude] },
        properties: { color: style.hex },
      },
    ],
  };
}

function popupHtml(shop: Shop, language: string) {
  const name = getShopName(shop, language);
  const group = getShopGroupName(shop, language);
  const description = getShopDescription(shop, language);
  const image = getShopPrimaryImage(shop);
  const style = getGroupStyle(shop.group?.name_ja || shop.group?.name_en || shop.group_name);

  return `<div style="font-family:system-ui,-apple-system,'Noto Sans JP',sans-serif;width:260px;padding:12px">
    ${
      image
        ? `<img src="${escapeHtml(image)}" alt="" style="display:block;width:100%;height:116px;object-fit:cover;border-radius:12px;margin-bottom:10px" />`
        : `<div style="height:86px;border-radius:12px;margin-bottom:10px;background:linear-gradient(135deg,${style.from},${style.to})"></div>`
    }
    <div style="font-size:10px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:${style.hex}">${escapeHtml(group)}</div>
    <div style="font-weight:800;font-size:15px;line-height:1.25;color:#1f2937;margin-top:2px">${escapeHtml(name)}</div>
    ${
      description
        ? `<div style="font-size:11px;line-height:1.5;color:#6b7280;margin-top:7px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(description)}</div>`
        : ''
    }
    <a href="/clubs/${escapeHtml(shop.id)}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:11px;padding:8px 11px;border-radius:9px;background:${style.hex};color:#fff;text-decoration:none;font-size:12px;font-weight:700">
      <span>${language === 'ja' ? '店舗ページを見る' : 'View club'}</span>
      <span aria-hidden="true">&rarr;</span>
    </a>
  </div>`;
}

function tooltipHtml(props: Record<string, unknown>, language: string, isCluster: boolean) {
  if (isCluster) {
    const count = Number(props.point_count || 0);
    return `<div style="font-family:system-ui,-apple-system,'Noto Sans JP',sans-serif;padding:7px 10px;text-align:center">
      <div style="font-weight:800;font-size:13px;color:#1f2937">${count} ${language === 'ja' ? '店舗' : 'clubs'}</div>
      <div style="font-size:10px;color:#6b7280;margin-top:1px">${language === 'ja' ? 'クリックで拡大' : 'Click to zoom in'}</div>
    </div>`;
  }

  const name = String(props.name || '');
  const group = String(props.group || '');
  const color = String(props.color || '#A868D8');
  return `<div style="font-family:system-ui,-apple-system,'Noto Sans JP',sans-serif;padding:7px 10px;max-width:210px">
    <div style="font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${escapeHtml(color)}">${escapeHtml(group)}</div>
    <div style="font-weight:800;font-size:12px;line-height:1.3;color:#1f2937;margin-top:1px">${escapeHtml(name)}</div>
  </div>`;
}

export default function ClubMap({
  shops,
  language,
  selectedShopId,
  hoveredShopId,
  onSelectShop,
}: {
  shops: Shop[];
  language: string;
  selectedShopId: string | null;
  hoveredShopId: string | null;
  onSelectShop: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const tooltipRef = useRef<MlPopup | null>(null);
  const detailPopupRef = useRef<MlPopup | null>(null);
  const onSelectRef = useRef(onSelectShop);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelectShop;
  }, [onSelectShop]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;
    let cancelled = false;

    maplibregl.setWorkerUrl(new URL('/maplibre-gl-worker.mjs', window.location.origin).href);

    let map: MlMap;
    try {
      map = new maplibregl.Map({
        container,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: [KABUKICHO_CENTER.lng, KABUKICHO_CENTER.lat],
        zoom: 15.1,
        pitch: 30,
        bearing: -8,
        attributionControl: false,
        cooperativeGestures: true,
      });
    } catch (error) {
      console.error('Failed to initialize the map:', error);
      const errorTimer = setTimeout(() => setMapError(true), 0);
      return () => clearTimeout(errorTimer);
    }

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
      // Style errors can be transient while tiles load.
    });

    mapRef.current = map;
    tooltipRef.current = new maplibregl.Popup({
      offset: 16,
      closeButton: false,
      closeOnClick: false,
      maxWidth: '240px',
      className: 'club-map-tooltip',
    });
    detailPopupRef.current = new maplibregl.Popup({
      offset: 22,
      closeButton: true,
      closeOnClick: false,
      maxWidth: '320px',
      className: 'club-map-popup',
    });

    const onResize = () => map.resize();
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      tooltipRef.current?.remove();
      detailPopupRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    if (!map.getSource(SHOPS_SOURCE)) {
      map.addSource(SHOPS_SOURCE, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
        cluster: true,
        clusterRadius: 46,
        clusterMaxZoom: 16,
      });
    }
    if (!map.getSource(SELECTED_SOURCE)) {
      map.addSource(SELECTED_SOURCE, { type: 'geojson', data: EMPTY_POINTS });
    }
    if (!map.getSource(HOVER_SOURCE)) {
      map.addSource(HOVER_SOURCE, { type: 'geojson', data: EMPTY_POINTS });
    }

    if (!map.getLayer(HOVER_HALO_LAYER)) {
      map.addLayer({
        id: HOVER_HALO_LAYER,
        type: 'circle',
        source: HOVER_SOURCE,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 13, 18, 22],
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.16,
          'circle-stroke-color': ['get', 'color'],
          'circle-stroke-width': 1.5,
          'circle-stroke-opacity': 0.5,
        },
      });
    }

    if (!map.getLayer(SELECTED_HALO_LAYER)) {
      map.addLayer({
        id: SELECTED_HALO_LAYER,
        type: 'circle',
        source: SELECTED_SOURCE,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 16, 18, 26],
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.2,
          'circle-stroke-color': ['get', 'color'],
          'circle-stroke-width': 2,
          'circle-stroke-opacity': 0.65,
        },
      });
    }

    if (!map.getLayer(CLUSTER_LAYER)) {
      map.addLayer({
        id: CLUSTER_LAYER,
        type: 'circle',
        source: SHOPS_SOURCE,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': '#A868D8',
          'circle-radius': ['interpolate', ['linear'], ['get', 'point_count'], 2, 17, 20, 24, 60, 31],
          'circle-opacity': 0.94,
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
          'circle-stroke-opacity': 0.95,
        },
      });
    }

    if (!map.getLayer(POINT_LAYER)) {
      map.addLayer({
        id: POINT_LAYER,
        type: 'circle',
        source: SHOPS_SOURCE,
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 14, 4.5, 18, 8],
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.96,
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
        },
      });
    }

    if (!map.getLayer(CLUSTER_COUNT_LAYER)) {
      map.addLayer({
        id: CLUSTER_COUNT_LAYER,
        type: 'symbol',
        source: SHOPS_SOURCE,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['Noto Sans Bold'],
          'text-size': 12,
        },
        paint: {
          'text-color': '#ffffff',
        },
      });
    }

    if (!map.getLayer(SELECTED_POINT_LAYER)) {
      map.addLayer({
        id: SELECTED_POINT_LAYER,
        type: 'circle',
        source: SELECTED_SOURCE,
        paint: {
          'circle-radius': 7,
          'circle-color': '#ffffff',
          'circle-stroke-color': ['get', 'color'],
          'circle-stroke-width': 3,
        },
      });
    }

    const showTooltip = (event: MapLayerMouseEvent, isCluster: boolean) => {
      const feature = event.features?.[0];
      if (!feature) return;
      const props = feature.properties as Record<string, unknown>;
      tooltipRef.current
        ?.setLngLat(event.lngLat)
        .setHTML(tooltipHtml(props, language, isCluster))
        .addTo(map);
    };

    const onClusterClick = async (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature) return;
      const clusterId = feature.properties?.cluster_id;
      if (typeof clusterId !== 'number') return;
      const source = map.getSource(SHOPS_SOURCE) as GeoJSONSource | undefined;
      if (!source) return;
      const coordinates = (feature.geometry as Point).coordinates as [number, number];
      try {
        const zoom = await source.getClusterExpansionZoom(clusterId);
        map.easeTo({ center: coordinates, zoom: Math.min(zoom + 0.3, 17.2), duration: 700 });
      } catch {
        map.easeTo({ center: coordinates, zoom: 17, duration: 700 });
      }
    };

    const onPointClick = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      const props = feature?.properties as ShopPointProperties | undefined;
      if (props?.id) onSelectRef.current(props.id);
    };

    const onClusterEnter = (event: MapLayerMouseEvent) => {
      map.getCanvas().style.cursor = 'pointer';
      showTooltip(event, true);
    };
    const onPointEnter = (event: MapLayerMouseEvent) => {
      map.getCanvas().style.cursor = 'pointer';
      showTooltip(event, false);
    };
    const onLeave = () => {
      map.getCanvas().style.cursor = '';
      tooltipRef.current?.remove();
    };

    map.on('click', CLUSTER_LAYER, onClusterClick);
    map.on('click', POINT_LAYER, onPointClick);
    map.on('mouseenter', CLUSTER_LAYER, onClusterEnter);
    map.on('mouseenter', POINT_LAYER, onPointEnter);
    map.on('mouseleave', CLUSTER_LAYER, onLeave);
    map.on('mouseleave', POINT_LAYER, onLeave);

    return () => {
      map.off('click', CLUSTER_LAYER, onClusterClick);
      map.off('click', POINT_LAYER, onPointClick);
      map.off('mouseenter', CLUSTER_LAYER, onClusterEnter);
      map.off('mouseenter', POINT_LAYER, onPointEnter);
      map.off('mouseleave', CLUSTER_LAYER, onLeave);
      map.off('mouseleave', POINT_LAYER, onLeave);
      tooltipRef.current?.remove();
    };
  }, [mapReady, language]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const source = map.getSource(SHOPS_SOURCE) as GeoJSONSource | undefined;
    source?.setData(shopsToGeoJSON(shops, language));
  }, [shops, language, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const source = map.getSource(SELECTED_SOURCE) as GeoJSONSource | undefined;
    const shop = selectedShopId ? shops.find((item) => item.id === selectedShopId) : undefined;

    if (!shop || typeof shop.latitude !== 'number' || typeof shop.longitude !== 'number') {
      source?.setData(EMPTY_POINTS);
      detailPopupRef.current?.remove();
      return;
    }

    source?.setData(pointCollection(shop));
    map.flyTo({ center: [shop.longitude, shop.latitude], zoom: 17, duration: 900, essential: true });
    detailPopupRef.current
      ?.setLngLat([shop.longitude, shop.latitude])
      .setHTML(popupHtml(shop, language))
      .addTo(map);
  }, [selectedShopId, shops, language, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const source = map.getSource(HOVER_SOURCE) as GeoJSONSource | undefined;
    const shop = hoveredShopId && hoveredShopId !== selectedShopId
      ? shops.find((item) => item.id === hoveredShopId)
      : undefined;
    source?.setData(pointCollection(shop));
  }, [hoveredShopId, selectedShopId, shops, mapReady]);

  if (mapError) {
    return (
      <div className="flex h-full w-full min-h-[420px] flex-col items-center justify-center bg-[#f3eee8] px-6 text-center">
        <p className="mb-2 text-sm font-semibold text-zinc-700">
          {language === 'ja' ? 'このブラウザではマップを表示できません' : 'This browser cannot display the map'}
        </p>
        <p className="mb-4 max-w-xs text-xs leading-relaxed text-zinc-500">
          {language === 'ja'
            ? 'WebGL2 に対応したブラウザでお試しください。クラブ一覧は下からも探せます。'
            : 'Please try a browser with WebGL2 support. You can still browse every club in the list below.'}
        </p>
        <a
          href="#discover"
          className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
        >
          {language === 'ja' ? 'クラブ一覧を見る' : 'Browse the club list'}
        </a>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full min-h-[420px]">
      <div ref={containerRef} className="absolute inset-0" />
      {!mapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f3eee8]">
          <div className="text-center">
            <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-zinc-500">{language === 'ja' ? 'マップを読み込み中...' : 'Loading map...'}</p>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden sm:block">
        <div className="rounded-full border border-card-border bg-background/90 px-3 py-1.5 text-[10px] font-semibold text-zinc-500 shadow-sm backdrop-blur">
          {language === 'ja' ? 'ピンをタップ / クラスターをクリックで拡大' : 'Tap a pin · click a cluster to zoom'}
        </div>
      </div>
    </div>
  );
}
