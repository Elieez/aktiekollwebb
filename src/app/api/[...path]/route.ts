import { NextRequest, NextResponse } from 'next/server';
import { API_KEY, BACKEND_URL } from '@/lib/backend';
import { buildUpstreamHeaders, isAllowedProxyPath } from '@/lib/proxy-policy';

// Hop-by-hop headers must not be forwarded between proxies
const HOP_BY_HOP = new Set([
  'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailers', 'transfer-encoding', 'upgrade',
]);

const PROXY_SECRET = process.env.PROXY_SHARED_SECRET ?? '';

async function proxy(req: NextRequest, path: string[]): Promise<NextResponse> {
  if (!isAllowedProxyPath(path)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const upstream = `${BACKEND_URL}/${path.join('/')}${req.nextUrl.search}`;
  const reqHeaders = buildUpstreamHeaders(req.headers, { apiKey: API_KEY, proxySecret: PROXY_SECRET });

  // Send the body as a buffer, not a stream: Node's fetch fails with "expected
  // non-null body source" when the backend answers 401 to a streamed body.
  const body = req.method !== 'GET' && req.method !== 'HEAD'
    ? await req.arrayBuffer()
    : undefined;

  const upstreamRes = await fetch(upstream, {
    method: req.method,
    headers: reqHeaders,
    body: body?.byteLength ? body : undefined,
    redirect: 'manual',
    cache: 'no-store',
  });

  const resHeaders = new Headers();
  upstreamRes.headers.forEach((value, key) => {
    if (!HOP_BY_HOP.has(key) && key !== 'set-cookie') {
      resHeaders.set(key, value);
    }
  });

  // Rewrite Set-Cookie headers: strip Domain= so the browser scopes cookies
  // to aktiekoll.com instead of the backend's domain. This makes auth cookies
  // first-party, which mobile browsers with strict privacy settings require.
  const setCookies: string[] =
    (upstreamRes.headers as Headers & { getSetCookie(): string[] }).getSetCookie?.()
    ?? (upstreamRes.headers.has('set-cookie') ? [upstreamRes.headers.get('set-cookie')!] : []);

  for (const cookie of setCookies) {
    resHeaders.append(
      'set-cookie',
      cookie
        .replace(/;\s*domain=[^;]+/gi, '')
        .replace(/;\s*samesite=[^;]+/gi, '; SameSite=Lax'),
    );
  }

  return new NextResponse(upstreamRes.body, {
    status: upstreamRes.status,
    headers: resHeaders,
  });
}

type Props = { params: Promise<{ path: string[] }> };

export async function GET(req: NextRequest, { params }: Props) {
  return proxy(req, (await params).path);
}
export async function POST(req: NextRequest, { params }: Props) {
  return proxy(req, (await params).path);
}
export async function PUT(req: NextRequest, { params }: Props) {
  return proxy(req, (await params).path);
}
export async function PATCH(req: NextRequest, { params }: Props) {
  return proxy(req, (await params).path);
}
export async function DELETE(req: NextRequest, { params }: Props) {
  return proxy(req, (await params).path);
}
export async function OPTIONS(req: NextRequest, { params }: Props) {
  return proxy(req, (await params).path);
}
