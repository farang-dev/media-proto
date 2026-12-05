import { NextResponse } from 'next/server';
import { getKabukichoNews } from '@/lib/news';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get('lang') === 'en' ? 'en' : 'ja';
  const items = await getKabukichoNews(30, lang);
  return NextResponse.json({ items }, {
    headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' },
  });
}
