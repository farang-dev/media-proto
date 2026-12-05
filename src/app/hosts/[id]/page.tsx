import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, Camera, MessageSquareShare, Ruler, Droplets, Cake, Award, Music2, Store, MapPin, Navigation, Sparkles, Eye } from 'lucide-react';
import ImageGallery from '@/components/ImageGallery';
import HostActionBar from '@/components/HostActionBar';
import InstagramSection from '@/components/InstagramSection';
import CommentSection from '@/components/CommentSection';
import { KnowHostCulture } from '@/components/KnowHostCulture';
import { getHost, getHostsByShop } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { getEnglishName, looksLikeDate, getEnglishAddress, getGoogleMapsUrl } from '@/lib/japanese';
import TikTokEmbed from '@/components/TikTokEmbed';

export const dynamic = 'force-dynamic';

const SITE = 'https://www.oshi-hos.xyz';

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await props.params;
  const host = await getHost(id);
  if (!host) return {};

  const name = getEnglishName(host.name_ja, host.name_en);
  const shopName = host.shop?.name_ja || '';
  const shopNameEn = host.shop ? getEnglishName(host.shop.name_ja, host.shop.name_en) : '';
  const groupName = host.shop?.group ? getEnglishName(host.shop.group.name_ja, host.shop.group.name_en) : '';
  const desc = host.bio_ja
    ? host.bio_ja.slice(0, 160).replace(/\n/g, ' ')
    : `${name} — Kabukicho host at ${shopNameEn || shopName}. Profile, rankings, and social links.`;

  const title = shopNameEn
    ? `${name} — Kabukicho Host at ${shopNameEn}`
    : `${name} — Kabukicho Host${shopName ? ` at ${shopName}` : ''}`;

  const keywords = [
    `${host.name_ja} 歌舞伎町 ホスト`,
    `${host.name_ja} kabukicho host`,
    `${name} kabukicho host`,
    `${name} shinjuku host`,
    `${name} tokyo host`,
    shopNameEn ? `${shopNameEn} host` : '',
    shopNameEn ? `${shopNameEn} kabukicho` : '',
    groupName ? `${groupName} host` : '',
    '歌舞伎町 ホスト', 'kabukicho host', 'shinjuku host', 'tokyo host',
  ].filter(Boolean);

  return {
    title,
    description: desc,
    keywords,
    alternates: { canonical: `/hosts/${host.id}` },
    openGraph: {
      title: `${name} — Kabukicho Host${shopNameEn ? ` at ${shopNameEn}` : ''}`,
      description: desc,
      url: `${SITE}/hosts/${host.id}`,
      images: host.image_urls?.[0] ? [{ url: host.image_urls[0], width: 600, height: 800, alt: name }] : undefined,
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} — Kabukicho Host${shopNameEn ? ` at ${shopNameEn}` : ''}`,
      description: desc,
      images: host.image_urls?.[0] ? [host.image_urls[0]] : undefined,
    },
  };
}

function normalizeBirthday(birthday: string | undefined): string {
  if (!birthday) return '';
  const cleaned = birthday.replace(/\(.*?\)/, '').trim();
  const m = cleaned.match(/(\d+)年(\d+)月(\d+)日/);
  if (m) return `${m[1]}/${m[2]}/${m[3]}`;
  const m2 = cleaned.match(/(\d+)月(\d+)日/);
  if (m2) return `${m2[1]}/${m2[2]}`;
  return cleaned;
}

function RankBadge({ rank, type }: { rank: number | null | undefined; type: string }) {
  if (rank == null) return null;
  const topStyles = [
    'border-yellow-400/40 bg-yellow-400/10 text-yellow-500',
    'border-zinc-300/50 bg-zinc-300/15 text-zinc-400',
    'border-amber-600/40 bg-amber-600/10 text-amber-600',
  ];
  const style = rank <= 3 ? topStyles[rank - 1] : 'border-card-border bg-card-bg text-zinc-500';
  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${style}`}>
      <Award className="w-3.5 h-3.5" />
      <span className="opacity-80">{type}</span>
      <span className="font-black">#{rank}</span>
    </div>
  );
}

export default async function HostPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const host = await getHost(id);

  if (!host) notFound();

  // Increment view count (fire and forget)
  const { data: viewData } = await supabase.from('hosts').select('view_count').eq('id', id).single();
  if (viewData) {
    await supabase.from('hosts').update({ view_count: (viewData.view_count || 0) + 1 }).eq('id', id);
  }

  const shop = host.shop;
  const name = getEnglishName(host.name_ja, host.name_en);
  const shopName = shop?.name_ja || '';
  const groupName = shop?.group ? getEnglishName(shop.group.name_ja, shop.group.name_en) : '';
  const shopAddress = shop?.address_ja ? getEnglishAddress(shop.address_ja) : '';
  const mainImage = host.image_urls?.[0] || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop';
  const otherImages = host.image_urls?.slice(1) || [];
  const bio = host.bio_ja?.includes('ホストクラブ紹介サイト') ? '' : host.bio_ja;

  const sameShopHosts = await getHostsByShop(host.shop_id, host.id);

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: host.name_ja,
    alternateName: host.name_en || undefined,
    url: `${SITE}/hosts/${host.id}`,
    image: host.image_urls?.[0] || undefined,
    worksFor: shop ? { '@type': 'Organization', name: shop.name_ja } : undefined,
    height: host.height || undefined,
    birthDate: host.birthday || undefined,
    sameAs: [
      host.instagram_url,
      host.twitter_url,
      host.tiktok_url,
      host.youtube_url,
    ].filter(Boolean),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Host Clubs', item: `${SITE}/clubs` },
      ...(shop ? [{ '@type': 'ListItem' as const, position: 3 as const, name: getEnglishName(shop.name_ja, shop.name_en), item: `${SITE}/clubs/${shop.id}` }] : []),
      { '@type': 'ListItem', position: shop ? 4 : 3, name: name },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div className="absolute -top-32 right-0 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute top-40 -left-20 h-72 w-72 rounded-full bg-accent-gold/10 blur-3xl" />
      </div>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href={shop ? `/clubs/${shop.id}` : '/clubs'}
          className="group inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-accent transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          {shop ? `Back to ${shopName}` : 'Back to clubs'}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_1fr] gap-8 lg:gap-12">
          {/* Left: Image gallery */}
          <div className="w-full sm:max-w-[340px] lg:sticky lg:top-24 self-start">
            <ImageGallery images={[mainImage, ...otherImages]} name={host.name_ja} />
            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                {(host.view_count || 0).toLocaleString()} views
              </span>
              {host.is_active && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              )}
            </div>
          </div>

          {/* Right: Info */}
          <div className="space-y-6">
            {/* Shop / group / address */}
            <div className="space-y-3">
              {(groupName || shop) && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {groupName && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.18em] text-accent-gold">
                      <Sparkles className="w-3 h-3" />
                      {groupName}
                    </span>
                  )}
                  {shop && (
                    <Link
                      href={`/clubs/${shop.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-light transition-colors"
                    >
                      <Store className="w-3.5 h-3.5" />
                      {shopName}
                    </Link>
                  )}
                </div>
              )}
              {shopAddress && shop && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{shopAddress}</span>
                  <a
                    href={getGoogleMapsUrl(shop.name_ja, shop.address_ja)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-bold text-accent hover:bg-accent/20 transition-colors"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    Navigate
                  </a>
                </div>
              )}

              {/* Name */}
              <div>
                <h1 className="text-4xl md:text-5xl font-black font-serif leading-tight text-foreground">
                  {host.name_ja}
                </h1>
                {host.name_en && host.name_en !== host.name_ja && (
                  <p className="mt-1 text-lg text-zinc-400">{name}</p>
                )}
              </div>
            </div>

            {/* Rankings */}
            <div className="flex flex-wrap gap-2">
              {host.monthly_rank != null && (
                <RankBadge rank={host.monthly_rank} type="Monthly" />
              )}
              {host.weekly_rank != null && (
                <RankBadge rank={host.weekly_rank} type="Weekly" />
              )}
              {host.daily_rank != null && (
                <RankBadge rank={host.daily_rank} type="Daily" />
              )}
              {host.rank_in_shop != null && (
                <RankBadge rank={host.rank_in_shop} type="Shop" />
              )}
            </div>

            {/* Actions */}
            <HostActionBar
              hostId={host.id}
              hostName={host.name_ja}
              initialVotes={host.votes_count || 0}
            />

            {/* Stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {host.birthday && looksLikeDate(host.birthday) && (
                <div className="rounded-xl border border-card-border bg-card-bg p-4 transition-colors hover:border-accent/30">
                  <Cake className="w-4 h-4 text-accent mb-1" />
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Birthday</p>
                  <p className="text-sm font-semibold mt-0.5">{normalizeBirthday(host.birthday)}</p>
                </div>
              )}
              {host.height && (
                <div className="rounded-xl border border-card-border bg-card-bg p-4 transition-colors hover:border-accent/30">
                  <Ruler className="w-4 h-4 text-accent mb-1" />
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Height</p>
                  <p className="text-sm font-semibold mt-0.5">{host.height}</p>
                </div>
              )}
              {host.blood_type && host.blood_type !== '?' && (
                <div className="rounded-xl border border-card-border bg-card-bg p-4 transition-colors hover:border-accent/30">
                  <Droplets className="w-4 h-4 text-accent mb-1" />
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Blood Type</p>
                  <p className="text-sm font-semibold mt-0.5">{host.blood_type}</p>
                </div>
              )}
              <div className="rounded-xl border border-card-border bg-card-bg p-4 transition-colors hover:border-accent/30">
                <Eye className="w-4 h-4 text-accent-light mb-1" />
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Views</p>
                <p className="text-sm font-semibold mt-0.5">{(host.view_count || 0).toLocaleString()}</p>
              </div>
            </div>

            {/* Bio */}
            {bio && (
              <div className="rounded-2xl border border-card-border bg-card-bg p-5">
                <p className="text-sm leading-relaxed text-zinc-400 whitespace-pre-wrap">{bio}</p>
              </div>
            )}

            {/* Social links */}
            <div className="flex flex-wrap items-center gap-2">
              {host.instagram_url && (
                <a
                  href={host.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <Camera className="w-4 h-4" />
                  Instagram
                </a>
              )}
              {host.twitter_url && (
                <a
                  href={host.twitter_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-card-bg px-4 py-2 text-sm font-semibold text-zinc-300 transition-colors hover:border-accent/40 hover:text-accent"
                >
                  <MessageSquareShare className="w-4 h-4" />
                  {host.twitter_url.includes('x.com') ? 'X' : 'Twitter'}
                </a>
              )}
              {host.tiktok_url && (
                <a
                  href={host.tiktok_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-card-bg px-4 py-2 text-sm font-semibold text-zinc-300 transition-colors hover:border-pink-400/50 hover:text-pink-400"
                >
                  <Music2 className="w-4 h-4" />
                  TikTok
                </a>
              )}
              {host.youtube_url && (
                <a
                  href={host.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-card-bg px-4 py-2 text-sm font-semibold text-zinc-300 transition-colors hover:border-red-500/50 hover:text-red-500"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"/>
                  </svg>
                  YouTube
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Q&A Section */}
        {host.qa_data && Object.keys(host.qa_data).length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold font-serif text-foreground mb-6">
              Profile Q&A
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(host.qa_data).map(([key, answer]) => {
                const en = host.qa_data_en?.[key];
                return (
                  <div key={key} className="rounded-xl bg-card-bg border border-card-border p-4">
                    <p className="text-[10px] font-semibold text-accent uppercase tracking-wider mb-1">{key}</p>
                    <p className="text-sm text-foreground font-medium">{answer}</p>
                    {en && (
                      <div className="mt-2 pt-2 border-t border-card-border">
                        <p className="text-[10px] text-zinc-500">{en.q}</p>
                        <p className="text-xs text-zinc-400 italic">{en.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TikTok Section */}
        {host.tiktok_url && (
          <div className="mt-16 max-w-md">
            <h2 className="text-2xl font-bold font-serif text-foreground mb-6">
              <div className="flex items-center gap-2">
                <Music2 className="w-5 h-5 text-pink-400" />
                <span>TikTok Videos</span>
              </div>
            </h2>
            <TikTokEmbed tiktokUrl={host.tiktok_url} />
          </div>
        )}

        {/* Instagram Section */}
        {host.instagram_url && (
          <section className="mt-16">
            <h2 className="mb-6 flex items-center gap-2 text-2xl font-bold font-serif text-foreground">
              <Camera className="w-5 h-5 text-pink-400" />
              <span>Instagram</span>
            </h2>
            <div className="max-w-md">
              <InstagramSection
                instagramUrl={host.instagram_url}
                hostName={host.name_ja}
                images={host.image_urls}
              />
            </div>
          </section>
        )}

        {/* Same shop hosts */}
        {sameShopHosts.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold font-serif text-foreground mb-6">
              Other Hosts at {shop ? getEnglishName(shop.name_ja, shop.name_en) : 'this club'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {sameShopHosts.map((h) => {
                const hName = getEnglishName(h.name_ja, h.name_en);
                return (
                  <Link
                    key={h.id}
                    href={`/hosts/${h.id}`}
                    className="rounded-2xl bg-card-bg border border-card-border overflow-hidden hover:border-accent/30 transition-all group"
                  >
                    <div className="aspect-[3/4] relative overflow-hidden">
                      <img
                        src={h.image_urls?.[0] || mainImage}
                        alt={hName}
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105 host-img"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-lg font-bold text-white font-serif leading-tight truncate">
                          {hName}
                        </p>
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        {h.height && <span>{h.height}</span>}
                        {h.height && h.blood_type && h.blood_type !== '?' && <span>·</span>}
                        {h.blood_type && h.blood_type !== '?' && <span>Type {h.blood_type}</span>}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Fan comments */}
        <section className="mt-16 max-w-2xl">
          <h2 className="mb-6 text-2xl font-bold font-serif text-foreground">
            Fan Comments
          </h2>
          <CommentSection type="host" targetId={host.id} />
        </section>

        {/* Culture guide */}
        <div className="mt-16">
          <KnowHostCulture />
        </div>
      </div>
    </div>
    </>
  );
}
