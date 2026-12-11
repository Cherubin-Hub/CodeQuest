import assert from "node:assert/strict";
import { test } from "node:test";
import { createNewsSession } from "../lib/news-session.ts";
import { NEWS_RELEASES, findNewsRelease, newsDate } from "../lib/news.ts";

test("duplicate mounts share one claim and only one popup consumes it", async () => {
  const session = createNewsSession();
  let calls = 0;
  const claim = async () => { calls++; return { show: true }; };
  const first = session.claim("user-a", "release-a", claim);
  const second = session.claim("user-a", "release-a", claim);
  assert.equal(first, second);
  assert.equal((await second).show, true);
  assert.equal(calls, 1);
  // Strict Mode can discard the first subscriber; the active one consumes it.
  assert.equal(session.consume("user-a", "release-a"), true);
  assert.equal(session.consume("user-a", "release-a"), false);
  assert.equal((await session.claim("user-a", "release-a", claim)).show, true);
  assert.equal(session.consume("user-a", "release-a"), false);
  assert.equal(calls, 1);
});

test("accounts and releases have separate eligibility", async () => {
  const session = createNewsSession();
  let calls = 0;
  const claim = async () => { calls++; return { show: true }; };
  await Promise.all([session.claim("a", "v1", claim), session.claim("b", "v1", claim), session.claim("a", "v2", claim)]);
  assert.equal(calls, 3);
  assert.ok(session.consume("a", "v1"));
  assert.ok(session.consume("b", "v1"));
  assert.ok(session.consume("a", "v2"));
  session.acknowledge("a", "v1");
  assert.equal(session.isSeen("a", "v1"), true);
  assert.equal(session.isSeen("b", "v1"), false);
  assert.equal(session.isSeen("a", "v2"), false);
});

test("already-seen server claims do not become new announcements", async () => {
  const session = createNewsSession();
  const result = await session.claim("a", "v1", async () => ({ show: false }));
  assert.equal(result.show, false);
  const again = await session.claim("a", "v1", async () => ({ show: true }));
  assert.equal(again.show, false);
});

test("transient claim failures can be retried", async () => {
  const session = createNewsSession();
  assert.ok((await session.claim("a", "v1", async () => { throw new Error("offline"); })).error);
  assert.ok((await session.claim("a", "v1", async () => ({ show: false, error: "database unavailable" }))).error);
  assert.equal((await session.claim("a", "v1", async () => ({ show: true }))).show, true);
});

test("release records have stable unique IDs and valid dates", () => {
  assert.equal(new Set(NEWS_RELEASES.map(release => release.id)).size, NEWS_RELEASES.length);
  for (const release of NEWS_RELEASES) {
    assert.equal(findNewsRelease(release.id), release);
    assert.ok(release.title && release.summary && release.highlights.length);
    assert.match(newsDate(release.date), /\d{4}/);
  }
  assert.equal(findNewsRelease("unknown-release"), undefined);
});
