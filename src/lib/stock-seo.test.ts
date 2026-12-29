import assert from "node:assert/strict";
import { test } from "node:test";
import { jsonLdString, stockDescription, stockJsonLd, stockTitle } from "./stock-seo.ts";

const investor = {
  companyName: "Investor AB",
  ticker: "INVE B",
  url: "https://www.aktiekoll.com/aktier/inve-b",
  buyCount: 3,
  sellCount: 7,
  shortPercent: 0.15,
};

test("title leads with the company name", () => {
  assert.equal(stockTitle(investor), "Investor AB (INVE B) – insiderhandel & aktiekurs");
  assert.equal(stockTitle({ companyName: "HEXA", ticker: "HEXA" }), "HEXA – insiderhandel & aktiekurs");
});

test("description uses the company's own figures", () => {
  assert.equal(
    stockDescription(investor),
    "10 insideraffärer i Investor AB det senaste året: 3 köp och 7 sälj. Blankning 0,15 %. Se insynshandel, kursgraf och blankning för INVE B."
  );
  assert.match(stockDescription({ ...investor, buyCount: 1, sellCount: 0 }), /^1 insideraffär i /);
  const none = stockDescription({ ...investor, buyCount: 0, sellCount: 0, shortPercent: null });
  assert.match(none, /^Inga köp eller sälj/);
  assert.doesNotMatch(none, /Blankning \d/);
});

test("breadcrumb ends at the canonical URL", () => {
  const crumbs = stockJsonLd(investor, "https://www.aktiekoll.com")["@graph"][1].itemListElement!;
  assert.equal(crumbs.at(-1)!.item, investor.url);
});

test("a company name can't close the script tag", () => {
  assert.doesNotMatch(jsonLdString({ name: "</script><script>alert(1)" }), /</);
});
