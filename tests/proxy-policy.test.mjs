import assert from "node:assert/strict";
import { test } from "node:test";
import { buildUpstreamHeaders, isAllowedProxyPath } from "../src/lib/proxy-policy.ts";

test("forwards only the API areas the browser uses", () => {
  assert.equal(isAllowedProxyPath(["auth", "google", "callback"]), true);
  assert.equal(isAllowedProxyPath(["follow"]), true);
  assert.equal(isAllowedProxyPath(["follow", "12"]), true);
  assert.equal(isAllowedProxyPath(["notification", "preferences"]), true);

  assert.equal(isAllowedProxyPath(["insidertrades", "page"]), false);
  assert.equal(isAllowedProxyPath(["company"]), false);
  assert.equal(isAllowedProxyPath(["shortpositions", "top"]), false);
  assert.equal(isAllowedProxyPath([]), false);
});

test("blocks paths that climb out of an allowed area", () => {
  for (const segment of ["..", ".", "../company", "..\\company", "%2e%2e", "%2E%2E%2Fcompany", ""]) {
    assert.equal(isAllowedProxyPath(["auth", segment, "company"]), false, JSON.stringify(segment));
  }
});

const settings = { apiKey: "the-key", proxySecret: "the-secret" };

test("adds the key and replaces whatever the visitor sent", () => {
  const headers = buildUpstreamHeaders(
    new Headers({
      host: "www.aktiekoll.com",
      "x-api-key": "forged",
      "x-aktiekoll-proxy-secret": "forged",
      "x-aktiekoll-client-ip": "192.0.2.1",
      "x-forwarded-for": "203.0.113.7, 10.0.0.1",
      authorization: "Bearer token",
      connection: "keep-alive",
    }),
    settings,
  );

  assert.equal(headers.get("x-api-key"), "the-key");
  assert.equal(headers.get("x-aktiekoll-proxy-secret"), "the-secret");
  assert.equal(headers.get("x-aktiekoll-client-ip"), "203.0.113.7");
  assert.equal(headers.get("x-forwarded-host"), "www.aktiekoll.com");
  assert.equal(headers.get("authorization"), "Bearer token");
  assert.equal(headers.has("connection"), false);
  assert.equal(headers.has("host"), false);
});

test("never passes on a visitor's own key when none is configured", () => {
  const headers = buildUpstreamHeaders(
    new Headers({ "x-api-key": "forged", "x-aktiekoll-proxy-secret": "forged" }),
    { apiKey: "", proxySecret: "" },
  );

  assert.equal(headers.has("x-api-key"), false);
  assert.equal(headers.has("x-aktiekoll-proxy-secret"), false);
});
