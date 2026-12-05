import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ExternalLink, Newspaper, Clock, MapPin } from 'lucide-react';
import { getKabukichoNews } from '@/lib/news';

export const revalidate = 1800;

const SITE = 'https://www.oshi-hos.xyz';

type Props = { searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const lang = sp.lang === 'en' ? 'en' : 'ja';
  const isEn = lang === 'en';
  const title = isEn ? 'Kabukicho Night News | OshiHos' : '歌舞伎町ナイトニュース | OshiHos';
  const description = isEn
    ? 'Latest Kabukicho, host club, and Tokyo nightlife news aggregated in one place.'
    : '歌舞伎町・ホストクラブ・ナイトライフの最新ニュースをまとめてチェック。';
  const url = `${SITE}/news${isEn ? '?lang=en' : ''}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ja: `${SITE}/news`,
        en: `${SITE}/news?lang=en`,
      },
    },
    openGraph: { title, description, url, type: 'website', locale: isEn ? 'en_US' : 'ja_JP' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

function formatDate(value: string, lang: 'ja' | 'en') {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'ja' ? 'ja-JP' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: lang === 'ja' ? 'Asia/Tokyo' : 'UTC',
  }).format(d);
}

export default async function NewsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const lang = sp.lang === 'en' ? 'en' : 'ja';
  const isEn = lang === 'en';
  const news = await getKabukichoNews(30, lang);

  const t = isEn
    ? {
        back: 'Back',
        badge: 'Kabukicho Night News',
        title: 'Kabukicho Night News',
        desc: 'Latest stories around Kabukicho, host clubs, and Tokyo nightlife, collected automatically.',
        source: 'Sources: Google News (Kabukicho / host clubs / nightlife)',
        stories: 'stories',
        empty: 'Could not load news right now. Please try again later.',
        note: 'Headlines belong to their original publishers. Full content and images are owned by the source.',
        jaLabel: '日本語',
        enLabel: 'English',
      }
    : {
        back: 'トップに戻る',
        badge: '歌舞伎町ナイトニュース',
        title: '歌舞伎町ナイトニュース',
        desc: '歌舞伎町・ホストクラブ・ナイトライフ周辺の最新ニュースを自動収集。気になる話題をまとめてチェックできます。',
        source: '配信元: Google News（歌舞伎町 / ホストクラブ / ナイトライフ）',
        stories: '件',
        empty: 'ニュースを取得できませんでした。しばらくしてから再度お試しください。',
        note: 'ニュース見出しは外部メディアに帰属します。各記事の全文・画像・著作権は配信元にあります。',
        jaLabel: '日本語',
        enLabel: 'English',
      };

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-background" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-accent transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              {t.back}
            </Link>
            <div className="flex items-center gap-1 rounded-lg border border-card-border bg-card-bg p-1 text-xs font-semibold">
              <Link href="/news" className={`px-3 py-1.5 rounded-md transition-colors ${!isEn ? 'bg-accent text-background' : 'text-zinc-400 hover:text-foreground'}`}>{t.jaLabel}</Link>
              <Link href="/news?lang=en" className={`px-3 py-1.5 rounded-md transition-colors ${isEn ? 'bg-accent text-background' : 'text-zinc-400 hover:text-foreground'}`}>{t.enLabel}</Link>
            </div>
          </div>

          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest mb-4 border border-accent/20">
              <Newspaper className="w-3.5 h-3.5" />
              {t.badge}
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-serif text-foreground mb-3">{t.title}</h1>
            <p className="text-zinc-400 max-w-2xl mx-auto text-sm leading-relaxed">{t.desc}</p>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="mb-4 flex items-center justify-between gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-accent" />
            <span>{t.source}</span>
          </div>
          <span>{news.length} {t.stories}</span>
        </div>

        {news.length === 0 ? (
          <div className="rounded-2xl border border-card-border bg-card-bg p-10 text-center">
            <Newspaper className="w-10 h-10 mx-auto mb-3 text-zinc-600" />
            <p className="text-zinc-400">{t.empty}</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {news.map((item, index) => (
              <Link
                key={`${item.id}-${index}`}
                href={`/news/${item.id}?lang=${lang}`}
                className="group rounded-2xl border border-card-border bg-card-bg p-4 sm:p-5 hover:border-accent/30 hover:bg-accent/[0.03] transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="hidden sm:flex w-10 h-10 rounded-xl bg-accent/10 text-accent items-center justify-center shrink-0 font-black text-sm">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm sm:text-base font-bold text-foreground leading-relaxed group-hover:text-accent transition-colors">
                      {item.title}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-500">
                      <span className="inline-flex items-center gap-1 font-medium text-zinc-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent/70" />
                        {item.source}
                      </span>
                      {item.publishedAt && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(item.publishedAt, lang)}
                        </span>
                      )}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-accent shrink-0 mt-1" />
                </div>
              </Link>
            ))}
          </div>
        )}

        <p className="mt-6 text-[11px] text-zinc-600 leading-relaxed">{t.note}</p>
      </section>
    </div>
  );
}
