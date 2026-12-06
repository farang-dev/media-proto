export type NewsItem = {
  id: string;
  title: string;
  link: string;
  publishedAt: string;
  source: string;
  summary: string;
  lang: 'ja' | 'en';
};

type FeedSpec = {
  url: string;
  lang: 'ja' | 'en';
  sourceHint?: string;
};

const FEEDS: FeedSpec[] = [
  {
    url: 'https://news.google.com/rss/search?q=%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA+when:30d&hl=ja&gl=JP&ceid=JP:ja',
    lang: 'ja',
    sourceHint: 'Google News',
  },
  {
    url: 'https://news.google.com/rss/search?q=kabukicho+host+club+when:30d&hl=en-US&gl=US&ceid=US:en',
    lang: 'en',
    sourceHint: 'Google News',
  },
];

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .trim();
}

function stripTags(input: string): string {
  return decodeEntities(input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
}

function pick(tag: string, block: string): string {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? decodeEntities(m[1]) : '';
}

function pickAtomLink(block: string): string {
  const m = block.match(/<link[^>]*href="([^"]+)"[^>]*\/?>/i);
  return m ? decodeEntities(m[1]) : '';
}

function normalizeSource(raw: string, fallback?: string): string {
  const clean = stripTags(raw);
  return clean || fallback || 'News';
}

function stableId(link: string, title: string): string {
  const base = `${link}::${title}`;
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = (hash * 31 + base.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
}

async function fetchFeed(spec: FeedSpec): Promise<NewsItem[]> {
  const res = await fetch(spec.url, {
    next: { revalidate: 1800 },
    headers: { 'User-Agent': 'OshiHosBot/1.0 (+https://www.oshi-hos.xyz)' },
  });
  if (!res.ok) return [];
  const xml = await res.text();

  const rssItems = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map((m) => m[1]);
  const atomItems = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)].map((m) => m[1]);
  const blocks = rssItems.length > 0 ? rssItems : atomItems;

  return blocks
    .map((block) => {
      const title = stripTags(pick('title', block));
      const link = pick('link', block) || pickAtomLink(block) || pick('guid', block);
      const pubRaw = pick('pubDate', block) || pick('published', block) || pick('updated', block);
      const publishedAt = pubRaw ? new Date(pubRaw).toISOString() : new Date().toISOString();
      const source = normalizeSource(pick('source', block) || pick('dc:creator', block), spec.sourceHint);
      const summary = stripTags(pick('description', block) || pick('summary', block) || pick('content', block)).slice(0, 280);
      return {
        id: stableId(link, title),
        title,
        link,
        publishedAt,
        source,
        summary,
        lang: spec.lang,
      } satisfies NewsItem;
    })
    .filter((item) => item.title && item.link.startsWith('http'));
}

function dedupe(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  const out: NewsItem[] = [];
  for (const item of items) {
    const key = item.link || item.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export async function getKabukichoNews(limit = 24, lang: 'all' | 'ja' | 'en' = 'all'): Promise<NewsItem[]> {
  const feeds = FEEDS.filter((f) => lang === 'all' || f.lang === lang);
  const results = await Promise.allSettled(feeds.map((f) => fetchFeed(f)));
  const items = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
  return dedupe(items)
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, limit);
}

export async function getKabukichoNewsById(id: string): Promise<NewsItem | null> {
  const all = await getKabukichoNews(120, 'all');
  return all.find((n) => n.id === id) || null;
}

async function translateText(text: string, target: 'en' | 'ja'): Promise<string> {
  const q = text.trim();
  if (!q) return '';
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(q.slice(0, 3000))}`;
  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) return q;
    const data = await res.json();
    const parts = Array.isArray(data?.[0]) ? data[0] : [];
    const out = parts.map((p: unknown) => (Array.isArray(p) && typeof p[0] === 'string' ? p[0] : '')).join('');
    return out || q;
  } catch {
    return q;
  }
}

export async function translateTexts(texts: string[], target: 'en' | 'ja'): Promise<string[]> {
  const out: string[] = [];
  for (const t of texts) {
    // sequential to be gentle on endpoint
    // eslint-disable-next-line no-await-in-loop
    out.push(await translateText(t, target));
  }
  return out;
}

function htmlToParagraphs(html: string): string[] {
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<(nav|header|footer|aside|form)[\s\S]*?<\/\1>/gi, ' ');

  const candidates: string[] = [];
  const patterns = [
    /<article[\s\S]*?<\/article>/gi,
    /<main[\s\S]*?<\/main>/gi,
    /<section[\s\S]*?<\/section>/gi,
    /<div[^>]*(?:content|article|body|entry|post|story|text)[^>]*>[\s\S]*?<\/div>/gi,
  ];
  for (const re of patterns) {
    const matches = cleaned.match(re);
    if (matches) candidates.push(...matches);
  }
  const source = candidates.length > 0 ? candidates.join(' ') : cleaned;

  const ps = [...source.matchAll(/<(p|h2|h3|li)[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map((m) => stripTags(m[2]))
    .map((t) => t.replace(/\s+/g, ' ').trim())
    .filter((t) => t.length >= 25)
    .filter((t) => !/^(cookie|privacy policy|subscribe|sign in|log in|advertisement|related articles?)$/i.test(t))
    .filter((t) => !/(著作権|利用規約|プライバシー|クッキー|ログイン|会員登録|関連記事|おすすめ記事|広告)/.test(t));

  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of ps) {
    const key = p.slice(0, 80);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
    if (out.length >= 24) break;
  }
  return out;
}

async function fetchReadableText(url: string): Promise<string[]> {
  const clean = url.replace(/^https?:\/\//, '');
  const candidates = [
    `https://r.jina.ai/https://${clean}`,
    `https://r.jina.ai/http://${clean}`,
  ];
  for (const proxied of candidates) {
    try {
      const res = await fetch(proxied, {
        next: { revalidate: 3600 },
        headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8' },
      });
      if (!res.ok) continue;
      const text = await res.text();
      const lines = text
        .split('\n')
        .map((l) => l.replace(/^#+\s*/, '').replace(/^\[?\!\[.*?\]\(.*?\)\]?\(.*?\)/, '').replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, '').trim())
        .filter((l) => l.length >= 20)
        .filter((l) => !/^(Title:|URL Source:|Published Time:|Markdown Content:|Warning:|Links\/Buttons:)/i.test(l))
        .filter((l) => !/^https?:\/\/\S+$/i.test(l))
        .filter((l) => !/(cookie|privacy policy|subscribe|sign in|log in|related articles|all rights reserved|share this)/i.test(l))
        .filter((l) => !/(著作権|利用規約|プライバシー|クッキー|ログイン|会員登録|関連記事|おすすめ記事|広告|ページトップ|シェア|続きを読む)/.test(l));
      const seen = new Set<string>();
      const out: string[] = [];
      for (const l of lines) {
        const key = l.slice(0, 90);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(l);
      }
      if (out.length >= 3) return out;
    } catch {
      // try next
    }
  }
  return [];
}

function extractMetaDescription(html: string): string {
  const patterns = [
    /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:description["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["'][^>]*>/i,
  ];
  for (const p of patterns) {
    const m = html.match(p);
    if (m?.[1]) return stripTags(m[1]);
  }
  return '';
}

function extractJsonLdText(html: string): string[] {
  const out: string[] = [];
  const scripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const s of scripts) {
    try {
      const raw = s[1].trim();
      if (!raw) continue;
      const data = JSON.parse(raw);
      const nodes = Array.isArray(data) ? data : [data];
      for (const node of nodes) {
        const body = node?.articleBody || node?.description || '';
        if (typeof body === 'string' && body.trim()) {
          body.split(/\n+|(?<=[。！？!?])\s+/).map((x: string) => stripTags(x).trim()).filter((x: string) => x.length >= 20).forEach((x: string) => out.push(x));
        }
      }
    } catch {
      // ignore malformed json-ld
    }
  }
  return out;
}

function decodeGoogleNewsUrl(url: string): string {
  try {
    const u = new URL(url);
    if (!u.hostname.includes('news.google.com')) return url;
    const direct = u.searchParams.get('url');
    if (direct && /^https?:/.test(direct) && !direct.includes('news.google.com')) return direct;
  } catch {
    // ignore
  }
  return url;
}

function extractPublisherFromGoogleHtml(html: string): string {
  const patterns = [
    /data-n-aurl="([^"]+)"/i,
    /data-n-au="([^"]+)"/i,
    /"sourceUrl":"(https?:\/\/[^"]+)"/i,
    /"url":"(https?:\/\/(?!news\.google\.com)[^"]+)"/i,
    /href="(https?:\/\/(?!news\.google\.com|www\.google\.com|accounts\.google\.com|policies\.google\.com|support\.google\.com)[^"]+)"/i,
  ];
  for (const p of patterns) {
    const m = html.match(p);
    if (m?.[1]) {
      const candidate = m[1].replace(/&amp;/g, '&');
      if (/^https?:/.test(candidate) && !candidate.includes('news.google.com') && !candidate.includes('gstatic.com') && !candidate.includes('googleusercontent.com')) {
        return candidate;
      }
    }
  }
  return '';
}

async function resolvePublisherUrl(url: string): Promise<string> {
  const decoded = decodeGoogleNewsUrl(url);
  if (decoded !== url) return decoded;
  if (!url.includes('news.google.com')) return url;

  const articleUrl = url.replace('/rss/articles/', '/articles/');
  const candidates = [articleUrl, url];
  for (const candidate of candidates) {
    try {
      const res = await fetch(candidate, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
          'Accept': 'text/html,application/xhtml+xml',
        },
        next: { revalidate: 3600 },
      });
      const finalUrl = res.url || candidate;
      if (finalUrl && !finalUrl.includes('news.google.com')) return finalUrl;
      const html = await res.text();
      const publisher = extractPublisherFromGoogleHtml(html);
      if (publisher) return publisher;
    } catch {
      // try next
    }
  }
  return url;
}

export async function getArticleBody(url: string): Promise<{ paragraphs: string[]; sourceUrl: string }>{
  try {
    const resolved = await resolvePublisherUrl(url);
    const res = await fetch(resolved, {
      next: { revalidate: 3600 },
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; OshiHosBot/1.0; +https://www.oshi-hos.xyz)',
        'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
      },
      redirect: 'follow',
    });
    const finalUrl = res.ok ? (res.url || resolved) : resolved;
    const html = res.ok ? await res.text() : '';
    const direct = html ? htmlToParagraphs(html) : [];
    const meta = html ? extractMetaDescription(html) : '';
    const jsonLd = html ? extractJsonLdText(html) : [];
    const mergedDirect = dedupeStrings([...direct, ...jsonLd, ...(meta ? [meta] : [])]);

    if (mergedDirect.length >= 3) return { paragraphs: mergedDirect.slice(0, 120), sourceUrl: finalUrl };

    const readable = await fetchReadableText(finalUrl);
    const merged = dedupeStrings([...mergedDirect, ...readable]);
    if (merged.length > 0) return { paragraphs: merged.slice(0, 120), sourceUrl: finalUrl };

    // last resort: try original url
    const readableOrig = await fetchReadableText(url);
    return { paragraphs: dedupeStrings(readableOrig).slice(0, 120), sourceUrl: finalUrl };
  } catch {
    const readable = await fetchReadableText(url);
    return { paragraphs: dedupeStrings(readable).slice(0, 120), sourceUrl: url };
  }
}

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const t = item.replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const key = t.slice(0, 120);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
}
