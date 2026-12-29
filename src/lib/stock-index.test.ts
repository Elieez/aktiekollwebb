import assert from "node:assert/strict";
import { test } from "node:test";
import { buildStockIndex, groupByLetter } from "./stock-index.ts";

const companies = [
  { code: "INVE-B", name: "Investor AB" },
  { code: "ALIF-B", name: "AddLife AB" },
  { code: "OEM-B", name: "Öresund AB" },
  { code: "2CUREX", name: "2cureX AB" },
];

test("keeps only symbols that belong to a company", () => {
  const list = buildStockIndex(companies, [
    { symbol: "INVE-B", lastTradeDate: "2026-12-10T10:00:00Z" },
    { symbol: "ADSLTC 8.25 11/08/25 DMTN", lastTradeDate: "2026-12-10T10:00:00Z" },
    { symbol: "ALIFBSEK", lastTradeDate: "2026-12-10T10:00:00Z" },
    { symbol: "UNRESOLVED", lastTradeDate: "2026-12-10T10:00:00Z" },
  ]);
  assert.deepEqual(list.map((s) => s.code), ["INVE-B"]);
});

test("merges .ST and casing variants and keeps the latest trade date", () => {
  const list = buildStockIndex(
    companies,
    [
      { symbol: "INVE-B", lastTradeDate: "2026-12-01T10:00:00Z" },
      { symbol: "inve-b.ST", lastTradeDate: "2026-12-10T10:00:00Z" },
    ],
    ["INVE-B.ST"]
  );
  assert.deepEqual(list, [{ code: "INVE-B", name: "Investor AB", lastTradeDate: "2026-12-10T10:00:00Z" }]);
});

test("adds shorted companies without trades, and skips missing symbols", () => {
  const list = buildStockIndex(companies, [], ["ALIF-B", null, "NOPE"]);
  assert.deepEqual(list, [{ code: "ALIF-B", name: "AddLife AB", lastTradeDate: null }]);
});

test("groups by letter in Swedish order, digits first", () => {
  const list = buildStockIndex(companies, [], companies.map((c) => c.code));
  assert.deepEqual(groupByLetter(list).map((g) => g.letter), ["0–9", "A", "I", "Ö"]);
});
