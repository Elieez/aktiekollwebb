import { getAllCompanies } from "./companies";
import { getTradedSymbols } from "./insider-trades";
import { getMostShorted } from "./short-positions";
import { buildStockIndex } from "../stock-index";

/** Every stock worth listing, for the sitemap and /aktier. Throws if the backend is down. */
export async function getStockIndex() {
  const [companies, traded, shorted] = await Promise.all([
    getAllCompanies(),
    getTradedSymbols(),
    getMostShorted("highest", 100), // null when unavailable; the rest still stands
  ]);
  return buildStockIndex(companies, traded, shorted?.items.map((i) => i.symbol) ?? []);
}

/**
 * During `next build` the backend may be out of reach, and the build must not fail for that.
 * At runtime a failure is passed on instead, so Next.js keeps serving the last good version.
 */
export async function getStockIndexOrEmptyInBuild() {
  try {
    return await getStockIndex();
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build") return [];
    throw error;
  }
}
