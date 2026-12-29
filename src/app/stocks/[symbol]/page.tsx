import { notFound, permanentRedirect } from "next/navigation";
import { stockPath } from "@/lib/stock-url";

// Old address of the stock pages. Shared and indexed links must keep working.
export default async function OldStockPage({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  if (!/^[A-Za-z0-9.\-]{1,20}$/.test(symbol)) notFound();
  permanentRedirect(stockPath(symbol));
}
