# Coy · Discover tab

**Live demo:** https://coy-discover-kaas.onrender.com (free Render instance: the first load after ~15 idle minutes takes up to a minute)

A swipe-based **Discover** tab for Coy, built as a standalone prototype. A bottom tab bar has a blank **Home** placeholder and the working **Discover** tab (swipe + matches).

**Stack:** React 19 (bundled with esbuild) · Node.js HTTP server · SQLite via [`@libsql/client`](https://github.com/tursodatabase/libsql-client-ts): a local file in development, hosted [Turso](https://turso.tech) (libSQL, SQLite-compatible) in production. Mobile-first.

## Run it

Requires **Node 22+**.

```bash
npm install
npm start          # builds the frontend, serves app + API on http://localhost:3000
npm test           # backend tests (node:test)
```

Data lives in `data/coy.db` (auto-created and seeded on first run). Set `DB_FILE` to use a different path, or `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` to use a hosted database. Use the "Reset demo data" link on the empty state to re-seed.

## Deploy (free: Render + Turso)

Render's free web services have no persistent disk: the filesystem is wiped on every restart, redeploy and idle spin-down. So in production the same SQLite schema lives in Turso's free hosted libSQL instead, and swipes and matches survive restarts.

1. **Turso:** sign up at [turso.tech](https://turso.tech) (free, no card), create a database, then copy its URL (`libsql://…`) and create a database token.
2. **Render:** choose **New → Blueprint**, pick this repo, and paste the two values when asked for `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. `render.yaml` sets up a free Node web service. The app creates the tables and seeds the demo data on first start.

Free instances sleep after ~15 idle minutes, so the first request after that takes up to a minute. Data is unaffected.

## Demo script

10 of the 35 seeded profiles have already liked you (3 more have passed on you). Like profiles until "It's a match!" pops up, then check **Matches**. Reload at any time: swipes and matches persist.

## API

| Method | Path | Description |
|---|---|---|
| GET | `/feed` | Profiles not yet swiped on, in a stable shuffled order |
| POST | `/swipe` `{targetId, direction: "like"\|"pass"}` | Records the swipe → `{ match, duplicate, profile? }` |
| GET | `/matches` | Mutual likes, newest first |
| POST | `/reset` | Demo helper: re-seed the database |

Errors return `{error}` with 400 (validation), 404 (unknown profile) or 405.

## Design decisions

- **Privacy is the core promise.** Nothing in the API reveals who liked the user:
  - `/feed` returns the identical shape for every profile, with no `likedYou`-style field.
  - Feed order is a hash shuffle of ids, independent of swipe data, so likers aren't clustered at the top.
  - A `pass` always returns `match: false`.
  - `/matches` only returns pairs where *both* directions are `like`. A match is derived from `swipes` rather than stored, so it can't drift out of sync.
- **A swiped profile never reappears:** `PRIMARY KEY (user_id, target_id)` plus a `NOT EXISTS` filter in the feed query.
- **Swipes are idempotent.** A double-tap or retry never creates duplicates, and the first decision wins, so a pass can't later be flipped to a like. The write and the reciprocal check run in one write batch (a single transaction, and a single round trip to Turso).
- **Validation:** self-swipe, unknown id, bad direction, non-integer id and malformed JSON are all rejected cleanly.
- **Swipe UX:** pointer events (touch + mouse), a rotating card with LIKE/NOPE stamps, a fly-off animation, and a next card peeking underneath. There are ✕ / ♥ buttons, plus ← / → keys on desktop. Swipes are optimistic with rollback and a toast if the request fails.
- Photos use `picsum.photos` placeholders and fall back to a gradient with an initial when offline.

## What I'd do next

Real auth and per-user feeds (the service is already parameterized by `userId`), feed pagination, rate limiting on `/swipe`, undo-last-swipe, and a notification when a match happens while the user is away.
