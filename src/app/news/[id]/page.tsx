import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, ArrowLeft, ExternalLink, Newspaper, Languages } from 'lucide-react';
import { getKabukichoNews, getKabukichoNewsById, getArticleBody, translateTexts } from '@/lib/news';

export const revalidate = 1800;

function localeLabel(locale: 'ja' | 'en') {
  return locale === 'ja' ? '日本語' : 'English';
}

function formatDate(iso: string, locale: 'ja' | 'en') {
  return new Date(iso).toLocaleDateString(locale === 'ja' ? 'ja-JP' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const sp = await searchParams;
  const lang: 'ja' | 'en' = sp.lang === 'en' ? 'en' : 'ja';
  const item = await getKabukichoNewsById(id);
  if (!item) return { title: 'News not found | OshiHos' };

  let title = item.title;
  let description = item.summary || `${item.title} - Kabukicho / host club news on OshiHos.`;
  if (lang === 'en' && item.lang === 'ja') {
    const [t, d] = await translateTexts([item.title, description], 'en');
    title = t;
    description = d;
  } else if (lang === 'ja' && item.lang === 'en') {
    const [t, d] = await translateTexts([item.title, description], 'ja');
    title = t;
    description = d;
  }

  const path = `/news/${item.id}`;
  const canonical = lang === 'ja' ? path : `${path}?lang=en`;
  return {
    title: `${title} | OshiHos News`,
    description,
    alternates: {
      canonical,
      languages: {
        ja: path,
        en: `${path}?lang=en`,
        'x-default': path,
      },
    },
    openGraph: {
      title: `${title} | OshiHos News`,
      description,
      url: `https://www.oshi-hos.xyz${canonical}`,
      type: 'article',
      locale: lang === 'ja' ? 'ja_JP' : 'en_US',
      publishedTime: item.publishedAt,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | OshiHos News`,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function NewsDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const lang: 'ja' | 'en' = sp.lang === 'en' ? 'en' : 'ja';

  const item = await getKabukichoNewsById(id);
  if (!item) notFound();

  const { paragraphs, sourceUrl } = await getArticleBody(item.link);

  let title = item.title;
  let summary = item.summary;
  let body = paragraphs;
  const needsTranslation = lang !== item.lang;
  if (needsTranslation) {
    const sourceTexts = [item.title, item.summary || '', ...body];
    const translated: string[] = [];
    const chunkSize = 6;
    for (let i = 0; i < sourceTexts.length; i += chunkSize) {
      const chunk = sourceTexts.slice(i, i + chunkSize);
      // sequential chunk translation to avoid overloading endpoint
      // eslint-disable-next-line no-await-in-loop
      const out = await translateTexts(chunk, lang);
      translated.push(...out);
    }
    title = translated[0] || title;
    summary = translated[1] || summary;
    const tBody = translated.slice(2).filter(Boolean);
    body = tBody.length > 0 ? tBody : body;
  }

  const relatedRaw = (await getKabukichoNews(20, 'all')).filter((n) => n.id !== item.id).slice(0, 6);
  const related = await Promise.all(relatedRaw.map(async (n) => {
    if (lang === n.lang) return n;
    const [title] = await translateTexts([n.title], lang);
    return { ...n, title: title || n.title };
  }));

  const t = {
    back: lang === 'ja' ? 'ニュース一覧へ' : 'Back to News',
    original: lang === 'ja' ? '元記事を開く' : 'Open original article',
    related: lang === 'ja' ? '関連ニュース' : 'Related News',
    source: lang === 'ja' ? '配信元' : 'Source',
    published: lang === 'ja' ? '掲載日' : 'Published',
    translated: lang === 'ja' ? '自動翻訳で表示中' : 'Auto-translated for readability',
    originalLang: lang === 'ja' ? '原文言語' : 'Original language',
    fullBodyMissing: lang === 'ja'
      ? '配信元サイトの構造により本文を完全に取得できない場合があります。全文は元記事でご確認ください。'
      : 'Some publishers block full-text extraction. Open the original article to read the complete story.',
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: title,
    datePublished: item.publishedAt,
    dateModified: item.publishedAt,
    inLanguage: lang,
    mainEntityOfPage: `https://www.oshi-hos.xyz/news/${item.id}${lang === 'en' ? '?lang=en' : ''}`,
    publisher: { '@type': 'Organization', name: 'OshiHos', url: 'https://www.oshi-hos.xyz' },
    sourceOrganization: { '@type': 'Organization', name: item.source },
    description: summary || title,
    isBasedOn: item.link,
  };

  return (
    <main className="min-h-screen bg-background text-foreground pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link href={lang === 'ja' ? '/news' : '/news?lang=en'} className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-accent transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {t.back}
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full border border-card-border bg-card-bg p-1 text-xs font-semibold">
            <Link href={`/news/${item.id}`} className={`px-3 py-1.5 rounded-full transition-colors ${lang === 'ja' ? 'bg-accent text-white' : 'text-zinc-400 hover:text-foreground'}`}>日本語</Link>
            <Link href={`/news/${item.id}?lang=en`} className={`px-3 py-1.5 rounded-full transition-colors ${lang === 'en' ? 'bg-accent text-white' : 'text-zinc-400 hover:text-foreground'}`}>EN</Link>
          </div>
        </div>

        <article className="rounded-3xl border border-card-border bg-card-bg p-6 sm:p-8">
          <p className="text-[11px] font-semibold text-accent uppercase tracking-[0.18em] mb-3 flex items-center gap-2">
            <Newspaper className="w-3.5 h-3.5" />
            Kabukicho News
          </p>
          <h1 className="text-2xl sm:text-4xl font-black font-serif leading-tight">{title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" />{formatDate(item.publishedAt, lang)}</span>
            <span>{t.source}: <span className="text-zinc-300">{item.source}</span></span>
            <span>{t.originalLang}: {localeLabel(item.lang)}</span>
            {needsTranslation && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 text-accent px-2 py-0.5">
                <Languages className="w-3 h-3" />{t.translated}
              </span>
            )}
          </div>

          {summary && (
            <p className="mt-6 text-base leading-relaxed text-zinc-300 border-l-2 border-accent/40 pl-4">
              {summary}
            </p>
          )}

          <div className="mt-8 space-y-5">
            {body.length > 0 ? (
              body.map((para, i) => (
                <p key={i} className="text-[15px] sm:text-base leading-8 text-zinc-200/90">
                  {para}
                </p>
              ))
            ) : (
              <p className="text-sm leading-7 text-zinc-400">{summary || t.fullBodyMissing}</p>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-card-border bg-background/60 p-4">
            <p className="text-xs text-zinc-500 leading-relaxed mb-3">{t.fullBodyMissing}</p>
            <a
              href={sourceUrl || item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              {t.original}
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-6 rounded-2xl border border-card-border bg-background overflow-hidden">
            <div className="px-4 py-3 border-b border-card-border flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">{lang === 'ja' ? '元記事をページ内で表示' : 'Read original on this page'}</p>
              <a href={sourceUrl || item.link} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline inline-flex items-center gap-1">
                {lang === 'ja' ? '別タブで開く' : 'Open in new tab'} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <iframe
              src={sourceUrl || item.link}
              title={title}
              className="w-full h-[75vh] bg-white"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
            />
          </div>
        </article>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-bold font-serif mb-4">{t.related}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {related.map((n) => (
                <Link
                  key={n.id}
                  href={`/news/${n.id}${lang === 'en' ? '?lang=en' : ''}`}
                  className="rounded-2xl border border-card-border bg-card-bg p-4 hover:border-accent/40 transition-colors"
                >
                  <p className="text-[10px] text-zinc-500 mb-2">{formatDate(n.publishedAt, lang)} · {n.source}</p>
                  <p className="text-sm font-semibold leading-snug line-clamp-3">{n.title}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
