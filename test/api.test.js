import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../server/db.js';
import { createService, HttpError } from '../server/service.js';
import { createServer } from '../server/index.js';
import { ME_ID, LIKED_ME } from '../server/seed.js';

const fresh = async () => createService(await openDb(':memory:'));

test('seeds 30+ profiles and feed excludes me', async () => {
  const feed = await (await fresh()).feed();
  assert.ok(feed.length >= 30);
  assert.ok(!feed.some((p) => p.id === ME_ID));
});

test('feed never exposes who liked the user (shape + order)', async () => {
  const feed = await (await fresh()).feed();
  const keys = new Set(feed.map((p) => Object.keys(p).sort().join()));
  assert.equal(keys.size, 1, 'every profile has identical fields');
  assert.ok(!JSON.stringify(feed).match(/like/i));
  // likers must not be clustered at the top
  const top10 = feed.slice(0, 10).filter((p) => LIKED_ME.includes(p.id)).length;
  assert.ok(top10 < 10 && top10 < LIKED_ME.length);
});

test('swiped profiles never reappear', async () => {
  const s = await fresh();
  const [a, b] = await s.feed();
  await s.swipe(a.id, 'pass'); await s.swipe(b.id, 'like');
  const ids = (await s.feed()).map((p) => p.id);
  assert.ok(!ids.includes(a.id) && !ids.includes(b.id));
});

test('like on someone who liked me creates a match; otherwise not', async () => {
  const s = await fresh();
  assert.equal((await s.swipe(LIKED_ME[0], 'like')).match, true);
  const nonLiker = (await s.feed()).find((p) => !LIKED_ME.includes(p.id) && ![4, 9, 17].includes(p.id));
  assert.equal((await s.swipe(nonLiker.id, 'like')).match, false);
  assert.deepEqual((await s.matches()).map((m) => m.id), [LIKED_ME[0]]);
});

test('pass never matches, even on a liker, and does not reveal them', async () => {
  const s = await fresh();
  const r = await s.swipe(LIKED_ME[1], 'pass');
  assert.deepEqual(r, { match: false, duplicate: false });
  assert.equal((await s.matches()).length, 0);
});

test('duplicate swipes are idempotent and cannot flip a decision', async () => {
  const s = await fresh();
  await s.swipe(LIKED_ME[2], 'pass');
  const r = await s.swipe(LIKED_ME[2], 'like');
  assert.equal(r.duplicate, true);
  assert.equal(r.match, false);
  assert.equal((await s.matches()).length, 0);
});

test('validation: self, unknown, bad direction, bad id', async () => {
  const s = await fresh();
  for (const [id, dir, status] of [[ME_ID, 'like', 400], [9999, 'like', 404], [2, 'love', 400], ['2', 'like', 400]]) {
    await assert.rejects(() => s.swipe(id, dir), (e) => e instanceof HttpError && e.status === status);
  }
});

test('swipes and matches persist across reopening the database', async () => {
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const file = mkdtempSync(tmpdir() + '/coy-') + '/t.db';
  await createService(await openDb(file)).swipe(LIKED_ME[0], 'like');
  const s2 = createService(await openDb(file));
  assert.equal((await s2.matches()).length, 1);
  assert.ok(!(await s2.feed()).some((p) => p.id === LIKED_ME[0]));
});

test('HTTP: GET /feed, POST /swipe, GET /matches', async () => {
  const server = createServer(await openDb(':memory:')).listen(0);
  const base = `http://localhost:${server.address().port}`;
  try {
    const { profiles } = await (await fetch(`${base}/feed`)).json();
    assert.ok(profiles.length >= 30);
    const r = await (await fetch(`${base}/swipe`, { method: 'POST', body: JSON.stringify({ targetId: LIKED_ME[0], direction: 'like' }) })).json();
    assert.equal(r.match, true);
    const { matches } = await (await fetch(`${base}/matches`)).json();
    assert.equal(matches.length, 1);
    const bad = await fetch(`${base}/swipe`, { method: 'POST', body: '{nope' });
    assert.equal(bad.status, 400);
  } finally { server.close(); }
});
