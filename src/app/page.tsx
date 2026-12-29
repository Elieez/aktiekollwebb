import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/site';
import { siteJsonLd } from '@/lib/stock-seo';
import TradesPage from './trades/page';

export const dynamic = 'force-dynamic';

export const metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteJsonLd(SITE_URL)} />
      <TradesPage />
    </>
  );
}