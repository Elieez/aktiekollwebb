// What the /api proxy lets through, and what it sends to the backend. Kept free of
// Next.js and path-alias imports so `npm test` can load it directly.

export const API_KEY_HEADER = "x-api-key";
const CLIENT_IP_HEADER = "x-aktiekoll-client-ip";
const PROXY_SECRET_HEADER = "x-aktiekoll-proxy-secret";

// Only the areas the browser itself calls. Trades, companies and short positions are
// fetched on the server, so proxying them would reopen the API to anyone.
const ALLOWED_AREAS = new Set(["auth", "follow", "notification"]);

const NOT_FORWARDED = new Set([
  "host",
  // Set by this proxy; a visitor must not choose them
  API_KEY_HEADER, CLIENT_IP_HEADER, PROXY_SECRET_HEADER,
  // Hop-by-hop headers must not be forwarded between proxies
  "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
  "te", "trailers", "transfer-encoding", "upgrade",
]);

export function isAllowedProxyPath(path: string[]): boolean {
  return ALLOWED_AREAS.has(path[0]?.toLowerCase()) && path.every((segment) => /^[\w-]+$/.test(segment));
}

export function buildUpstreamHeaders(
  incoming: Headers,
  { apiKey, proxySecret }: { apiKey: string; proxySecret: string },
): Headers {
  const headers = new Headers();
  incoming.forEach((value, key) => {
    if (!NOT_FORWARDED.has(key)) headers.set(key, value);
  });

  // Forward the original host so the backend builds correct OAuth redirect_uri
  const host = incoming.get("host");
  if (host) headers.set("x-forwarded-host", host);

  if (apiKey) headers.set(API_KEY_HEADER, apiKey);

  // The backend rate-limits per visitor but only sees this proxy's address. It trusts the
  // visitor address we send only when the secret matches its own Proxy__SharedSecret.
  // Vercel overwrites x-forwarded-for, so a visitor cannot choose this value.
  const clientIp = incoming.get("x-forwarded-for")?.split(",")[0].trim();
  if (proxySecret && clientIp) {
    headers.set(CLIENT_IP_HEADER, clientIp);
    headers.set(PROXY_SECRET_HEADER, proxySecret);
  }
  return headers;
}
