import Link from 'next/link';
import { ArrowLeft, ExternalLink, Newspaper, Clock, MapPin } from 'lucide-react';
import { getKabukichoNews } from '@/lib/news';

export const revalidate = 1800;

export const metadata = {
  title: '歌舞伎町ナイトニュース | OshiHos',
  description: '歌舞伎町・ホストクラブ・ナイトライフの最新ニュースをまとめてチェック。',
};

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('ja-JP', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Tokyo',
  }).format(d);
}

export default async function NewsPage() {
  const news = await getKabukichoNews(30);

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-background" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-accent transition-colors mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back
          </Link>

          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest mb-4 border border-accent/20">
              <Newspaper className="w-3.5 h-3.5" />
              Kabukicho Night News
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-serif text-foreground mb-3">
              歌舞伎町ナイトニュース
            </h1>
            <p className="text-zinc-400 max-w-2xl mx-auto text-sm leading-relaxed">
              歌舞伎町・ホストクラブ・ナイトライフ周辺の最新ニュースを自動収集。気になる話題をまとめてチェックできます。
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="mb-4 flex items-center justify-between gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-accent" />
            <span>Sources: Google News (歌舞伎町 / ホストクラブ / ナイトライフ)</span>
          </div>
          <span>{news.length} stories</span>
        </div>

        {news.length === 0 ? (
          <div className="rounded-2xl border border-card-border bg-card-bg p-10 text-center">
            <Newspaper className="w-10 h-10 mx-auto mb-3 text-zinc-600" />
            <p className="text-zinc-400">ニュースを取得できませんでした。しばらくしてから再度お試しください。</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {news.map((item, index) => (
              <a
                key={`${item.link}-${index}`}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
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
                          {formatDate(item.publishedAt)}
                        </span>
                      )}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-accent shrink-0 mt-1" />
                </div>
              </a>
            ))}
          </div>
        )}

        <p className="mt-6 text-[11px] text-zinc-600 leading-relaxed">
          ニュース見出しは外部メディアに帰属します。各記事の全文・画像・著作権は配信元にあります。
        </p>
      </section>
    </div>
  );
}
