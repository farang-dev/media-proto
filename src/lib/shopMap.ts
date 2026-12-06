import type { FeatureCollection, Point } from 'geojson';
import type { Shop } from './db';
import { getEnglishAddress, getEnglishName } from './japanese';

export interface GroupStyle {
  hex: string;
  from: string;
  to: string;
}

const GROUP_STYLES: { keys: string[]; style: GroupStyle }[] = [
  { keys: ['air group', 'air'], style: { hex: '#0EA5E9', from: '#38BDF8', to: '#4338CA' } },
  { keys: ['acqua'], style: { hex: '#0891B2', from: '#22D3EE', to: '#2563EB' } },
  { keys: ['groupdandy', 'dandy'], style: { hex: '#9333EA', from: '#8B5CF6', to: '#C026D3' } },
  { keys: ['冬月', 'fuyutsuki'], style: { hex: '#059669', from: '#34D399', to: '#0D9488' } },
  { keys: ["l's collection", 'l collection', 'lcolle'], style: { hex: '#DB2777', from: '#F472B6', to: '#BE123C' } },
  { keys: ['smappa'], style: { hex: '#D97706', from: '#FBBF24', to: '#E11D48' } },
  { keys: ['rio group', 'rio'], style: { hex: '#DC2626', from: '#F97316', to: '#DC2626' } },
];

const DEFAULT_GROUP_STYLE: GroupStyle = { hex: '#A868D8', from: '#A868D8', to: '#E0A96D' };

export function getGroupStyle(groupName?: string | null): GroupStyle {
  const name = (groupName || '').toLowerCase();
  for (const entry of GROUP_STYLES) {
    if (entry.keys.some((key) => name.includes(key))) return entry.style;
  }
  return DEFAULT_GROUP_STYLE;
}

export function getShopGroupStyle(shop: Shop): GroupStyle {
  return getGroupStyle(shop.group?.name_ja || shop.group?.name_en || shop.group_name);
}

export function getShopName(shop: Shop, language: string): string {
  return language === 'ja' ? shop.name_ja : getEnglishName(shop.name_ja, shop.name_en);
}

export function getShopGroupName(shop: Shop, language: string): string {
  if (!shop.group) return language === 'ja' ? 'その他' : 'Independent';
  return language === 'ja'
    ? shop.group.name_ja
    : getEnglishName(shop.group.name_ja, shop.group.name_en);
}

export function getGroupDescription(shop: Shop, language: string): string {
  if (!shop.group) return '';
  const ja = (shop.group.description_ja || '').trim();
  const en = (shop.group.description_en || '').trim();
  return language === 'ja' ? ja || en : en || ja;
}

export function getShopDescription(shop: Shop, language: string): string {
  const ja = (shop.description_ja || '').trim();
  const en = (shop.description_en || '').trim();
  return language === 'ja' ? ja || en : en || ja;
}

export function getShopAddress(shop: Shop, language: string): string {
  if (language === 'ja') {
    return (shop.address_ja || '').replace(/\(地図\)/g, '').replace(/\s+/g, ' ').trim();
  }
  const raw = shop.address_en || getEnglishAddress(shop.address_ja) || shop.address_ja || '';
  return raw.replace(/\(地図\)/g, '').replace(/\s+/g, ' ').trim();
}

export function getShopImages(shop: Shop): string[] {
  const images = [...(shop.image_urls || [])];
  if (shop.logo_url) images.push(shop.logo_url);
  return [...new Set(images.filter(Boolean))];
}

export function getShopPrimaryImage(shop: Shop): string | undefined {
  return shop.image_urls?.find(Boolean) || shop.logo_url || undefined;
}

const FEATURE_RULES: { ja: string; en: string; test: RegExp }[] = [
  { ja: 'VIPルーム', en: 'VIP rooms', test: /VIP/i },
  { ja: 'シャンパン', en: 'Champagne', test: /シャンパン|champagne/i },
  { ja: '飲み放題', en: 'All-you-can-drink', test: /飲み放題|all-you-can-drink|nomihodai/i },
  { ja: '初回プラン', en: 'First-timer plans', test: /初回|first[- ]time|initial fee/i },
  { ja: '大型フロア', en: 'Large floor', test: /大型|坪|巨大|large|spacious|expansive/i },
  { ja: 'シャンデリア', en: 'Chandeliers', test: /シャンデリア|chandelier/i },
  { ja: 'LED演出', en: 'LED shows', test: /LED/i },
  { ja: '有名ホスト在籍', en: 'Star hosts', test: /有名|人気|famous|popular|celebrity|model/i },
  { ja: 'プロデュース店', en: 'Star-produced', test: /プロデュース|produced/i },
  { ja: 'ラグジュアリー', en: 'Luxurious', test: /ラグジュアリー|luxur|high[- ]end|上質|高級/i },
  { ja: 'アットホーム', en: 'Cozy vibe', test: /アットホーム|cozy|relax|落ち着/i },
  { ja: 'イケメン揃い', en: 'Handsome cast', test: /イケメン|handsome|good[- ]looking/i },
];

export function getShopFeatures(shop: Shop, language: string): string[] {
  const haystack = [
    shop.description_ja,
    shop.description_en,
    shop.system_info_ja,
    shop.system_info_en,
    shop.group?.description_ja,
    shop.group?.description_en,
  ]
    .filter(Boolean)
    .join('\n');

  const features: string[] = [];
  for (const rule of FEATURE_RULES) {
    if (rule.test.test(haystack)) {
      features.push(language === 'ja' ? rule.ja : rule.en);
    }
    if (features.length >= 5) break;
  }
  return features;
}

export interface ShopSystemInfo {
  hours?: string;
  firstPrice?: string;
  closed?: string;
}

function firstMatch(text: string, pattern: RegExp): string | undefined {
  const match = text.match(pattern);
  const value = match?.[1]?.replace(/\s+/g, ' ').trim();
  return value ? value.slice(0, 90) : undefined;
}

export function getShopSystemInfo(shop: Shop, language: string): ShopSystemInfo {
  const text = language === 'ja'
    ? (shop.system_info_ja || shop.system_info_en || '')
    : (shop.system_info_en || shop.system_info_ja || '');

  return {
    hours: firstMatch(text, /(?:営業時間|Business hours)\s*[:：]\s*([^\n]+)/i),
    firstPrice: firstMatch(text, /(?:初回料金|Initial fee|First[- ]time fee)\s*[:：]\s*([^\n]+)/i),
    closed: firstMatch(text, /(?:定休日|Closed)\s*[:：]\s*([^\n]+)/i),
  };
}

export interface ShopPointProperties {
  id: string;
  name: string;
  group: string;
  description: string;
  color: string;
  from: string;
  to: string;
}

export function shopsToGeoJSON(
  shops: Shop[],
  language: string
): FeatureCollection<Point, ShopPointProperties> {
  return {
    type: 'FeatureCollection',
    features: shops
      .filter((shop) => typeof shop.latitude === 'number' && typeof shop.longitude === 'number')
      .map((shop) => {
        const style = getShopGroupStyle(shop);
        return {
          type: 'Feature' as const,
          geometry: {
            type: 'Point' as const,
            coordinates: [shop.longitude as number, shop.latitude as number],
          },
          properties: {
            id: shop.id,
            name: getShopName(shop, language),
            group: getShopGroupName(shop, language),
            description: getShopDescription(shop, language).slice(0, 150),
            color: style.hex,
            from: style.from,
            to: style.to,
          },
        };
      }),
  };
}
