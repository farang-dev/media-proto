export type NewsItem = {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  image?: string;
};

const FEEDS = [
  {
    name: 'Kabukicho',
    url: 'https://news.google.com/rss/search?q=%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA+when:30d&hl=ja&gl=JP&ceid=JP:ja',
  },
  {
    name: 'Host Club',
    url: 'https://news.google.com/rss/search?q=%E3%83%9B%E3%82%B9%E3%83%88%E3%82%AF%E3%83%A9%E3%83%96+%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA+when:30d&hl=ja&gl=JP&ceid=JP:ja',
  },
  {
    name: 'Nightlife',
    url: 'https://news.google.com/rss/search?q=%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA+%E3%83%8A%E3%82%A4%E3%83%88+when:30d&hl=ja&gl=JP&ceid=JP:ja',
  },
];

function decodeHtml(str: string) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

function pickTag(block: string, tag: string) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? decodeHtml(m[1]) : '';
}

function pickAttr(block: string, tag: string, attr: string) {
  const m = block.match(new RegExp(`<${tag}[^>]*${attr}="([^"]+)"[^>]*>`, 'i'));
  return m ? decodeHtml(m[1]) : '';
}

export async function getKabukichoNews(limit = 24): Promise<NewsItem[]> {
  const results = await Promise.all(
    FEEDS.map(async (feed) => {
      try {
        const res = await fetch(feed.url, {
          next: { revalidate: 1800 },
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OshiHosBot/1.0)' },
        });
        if (!res.ok) return [] as NewsItem[];
        const xml = await res.text();
        const items = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
        return items.map((block) => {
          const title = pickTag(block, 'title');
          const link = pickTag(block, 'link') || pickAttr(block, 'link', 'href');
          const source = pickTag(block, 'source') || pickAttr(block, 'source', 'url') || 'Google News';
          const publishedAt = pickTag(block, 'pubDate');
          return { title, link, source, publishedAt };
        });
      } catch {
        return [] as NewsItem[];
      }
    })
  );

  const seen = new Set<string>();
  const merged = results
    .flat()
    .filter((item) => item.title && item.link)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .filter((item) => {
      const key = item.link || item.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  return merged.slice(0, limit);
}
