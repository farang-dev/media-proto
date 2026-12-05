import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, Clock, Newspaper } from 'lucide-react';
import { getKabukichoNewsById, getKabukichoNews } from '@/lib/news';

export const revalidate = 1800;
const SITE = 'https://www.oshi-hos.xyz';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
};

function formatDate(value: string, lang: 'ja' | 'en') {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'ja' ? 'ja-JP' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: lang === 'ja' ? 'Asia/Tokyo' : 'UTC',
  }).format(d);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const sp = await searchParams;
  const lang = sp.lang === 'en' ? 'en' : 'ja';
  const isEn = lang === 'en';
  const item = await getKabukichoNewsById(id, lang) || await getKabukichoNewsById(id, isEn ? 'ja' : 'en');
  if (!item) return { title: 'News | OshiHos' };

  const title = `${item.title} | OshiHos`;
  const description = isEn
    ? `Kabukicho night news from ${item.source}: ${item.title}`
    : `${item.source}の歌舞伎町ニュース: ${item.title}`;
  const url = `${SITE}/news/${id}${isEn ? '?lang=en' : ''}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ja: `${SITE}/news/${id}`,
        en: `${SITE}/news/${id}?lang=en`,
      },
    },
    openGraph: { title, description, url, type: 'article', locale: isEn ? 'en_US' : 'ja_JP' },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
  };
}

export default async function NewsDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const lang = sp.lang === 'en' ? 'en' : 'ja';
  const isEn = lang === 'en';
  const item = await getKabukichoNewsById(id, lang) || await getKabukichoNewsById(id, isEn ? 'ja' : 'en');
  if (!item) notFound();

  const t = isEn
    ? {
        back: 'Back to News',
        badge: 'Kabukicho Night News',
        source: 'Source',
        published: 'Published',
        open: 'Read original article',
        note: 'This story is published by an external media outlet. Read the full article on the source website.',
        more: 'More news',
      }
    : {
        back: 'ニュース一覧へ',
        badge: '歌舞伎町ナイトニュース',
        source: '配信元',
        published: '掲載日時',
        open: '元記事を読む',
        note: 'この記事は外部メディアで配信されたニュースです。全文は配信元サイトでご確認ください。',
        more: '他のニュース',
      };

  const more = (await getKabukichoNews(8, lang)).filter((n) => n.id !== item.id).slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link href={`/news${isEn ? '?lang=en' : ''}`} className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-accent transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            {t.back}
          </Link>
          <div className="flex items-center gap-1 rounded-lg border border-card-border bg-card-bg p-1 text-xs font-semibold">
            <Link href={`/news/${id}`} className={`px-3 py-1.5 rounded-md transition-colors ${!isEn ? 'bg-accent text-background' : 'text-zinc-400 hover:text-foreground'}`}>日本語</Link>
            <Link href={`/news/${id}?lang=en`} className={`px-3 py-1.5 rounded-md transition-colors ${isEn ? 'bg-accent text-background' : 'text-zinc-400 hover:text-foreground'}`}>English</Link>
          </div>
        </div>

        <article className="rounded-3xl border border-card-border bg-card-bg overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-card-border bg-gradient-to-br from-accent/10 via-transparent to-transparent">
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest mb-5 border border-accent/20">
              <Newspaper className="w-3.5 h-3.5" />
              {t.badge}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-serif text-foreground leading-tight">{item.title}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-400">
              <span><span className="text-zinc-500">{t.source}:</span> <span className="text-foreground font-medium">{item.source}</span></span>
              {item.publishedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-accent" />
                  <span className="text-zinc-500">{t.published}:</span>
                  <span>{formatDate(item.publishedAt, lang)}</span>
                </span>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">{t.note}</p>
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-background hover:bg-accent-light transition-colors"
            >
              {t.open}
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </article>

        {more.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-bold font-serif text-foreground mb-4">{t.more}</h2>
            <div className="grid gap-3">
              {more.map((n) => (
                <Link key={n.id} href={`/news/${n.id}?lang=${lang}`} className="rounded-xl border border-card-border bg-card-bg p-4 hover:border-accent/30 transition-colors">
                  <p className="text-sm font-semibold text-foreground leading-relaxed">{n.title}</p>
                  <p className="mt-1 text-[11px] text-zinc-500">{n.source}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
