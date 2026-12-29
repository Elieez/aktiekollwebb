import { NextResponse } from 'next/server';
import { searchCompanies } from '@/lib/api/companies';

const QUERY_MAX_LENGTH = 100;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get('query') ?? '';
  const query = raw.normalize('NFC').trim().slice(0, QUERY_MAX_LENGTH);

  if (query.length < 2) {
    return NextResponse.json([]);
  }

  try {
    const results = await searchCompanies(query, 10);

    const mapped = results.map(company => ({
      symbol: company.code,
      description: company.name,
    }));

    return NextResponse.json(mapped, {
      headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=600' },
    });
  } catch {
    // An empty list would tell the visitor that the company doesn't exist
    return NextResponse.json({ error: 'Search is unavailable' }, { status: 502 });
  }
}