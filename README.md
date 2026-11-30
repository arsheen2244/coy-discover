# Coy · Discover tab

**Live demo:** _coming soon (Render link will go here)_

A swipe-based **Discover** tab for Coy, built as a standalone prototype. A bottom tab bar has a blank **Home** placeholder and the working **Discover** tab (swipe + matches).

**Stack:** React 19 (bundled with esbuild) · Node.js HTTP server · SQLite (Node's built-in `node:sqlite`, so no native modules). Mobile-first.

## Run it

Requires **Node ≥ 22.5**.

```bash
npm install
npm start          # builds the frontend, serves app + API on http://localhost:3000
npm test           # backend tests (node:test)
```

Data lives in `data/coy.db` (auto-created and seeded on first run). Use the "Reset demo data" link on the empty state to re-seed.

## Deploy (Render)

`render.yaml` describes the service. In Render, choose **New → Blueprint** and pick this repo. It creates a Node web service on the Starter plan with a 1 GB persistent disk mounted at `/var/data`, and sets `DB_FILE=/var/data/coy.db` so swipes and matches survive restarts and redeploys. Persistent disks need a paid instance type. On the free plan the SQLite file is wiped on every restart.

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
- **Swipes are idempotent.** A double-tap or retry never creates duplicates, and the first decision wins, so a pass can't later be flipped to a like. The write and the reciprocal check run in one `BEGIN IMMEDIATE` transaction.
- **Validation:** self-swipe, unknown id, bad direction, non-integer id and malformed JSON are all rejected cleanly.
- **Swipe UX:** pointer events (touch + mouse), a rotating card with LIKE/NOPE stamps, a fly-off animation, and a next card peeking underneath. There are ✕ / ♥ buttons, plus ← / → keys on desktop. Swipes are optimistic with rollback and a toast if the request fails.
- Photos use `picsum.photos` placeholders and fall back to a gradient with an initial when offline.

## What I'd do next

Real auth and per-user feeds (the service is already parameterized by `userId`), feed pagination, rate limiting on `/swipe`, undo-last-swipe, and a notification when a match happens while the user is away.
