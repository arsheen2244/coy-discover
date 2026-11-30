<div align="center">

# 💘 Coy · Discover

### Swipe. Match. Stay private.

A mobile-first **Discover tab** prototype for Coy, the privacy-first crush-matching app.<br/>
Swipe through profiles, get an instant *"It's a match!"* when the feeling is mutual,<br/>
and never learn who liked you until you like them back.

<br/>

[![Live demo](https://img.shields.io/badge/▶_Live_demo-coy--discover-ff4d6d?style=for-the-badge)](https://coy-discover-kaas.onrender.com)
&nbsp;
[![Part A](https://img.shields.io/badge/📄_Part_A-Feature_ideas-7c3aed?style=for-the-badge)](PART_A.md)

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-libSQL_%2F_Turso-003B57?style=flat-square&logo=sqlite&logoColor=white)
![esbuild](https://img.shields.io/badge/esbuild-bundled-FFCF00?style=flat-square&logo=esbuild&logoColor=black)
![Render](https://img.shields.io/badge/Render-free_plan-46E3B7?style=flat-square&logo=render&logoColor=black)
![Tests](https://img.shields.io/badge/tests-9_passing-22c55e?style=flat-square)

</div>

<br/>

## 📱 Screenshots

<div align="center">
<table>
  <tr>
    <td align="center"><img src="docs/screenshots/swipe.jpg" width="230" alt="Swipe card"/></td>
    <td align="center"><img src="docs/screenshots/match.jpg" width="230" alt="It's a match"/></td>
    <td align="center"><img src="docs/screenshots/matches.jpg" width="230" alt="Matches grid"/></td>
  </tr>
  <tr>
    <td align="center"><b>Swipe</b><br/><sub>Drag, tap ✕ / ♥, or use ← / →</sub></td>
    <td align="center"><b>It's a match!</b><br/><sub>Only when the like is mutual</sub></td>
    <td align="center"><b>Matches</b><br/><sub>Mutual likes, newest first</sub></td>
  </tr>
</table>
</div>

> [!TIP]
> **Try it in 30 seconds:** open the [live demo](https://coy-discover-kaas.onrender.com) and keep liking. 10 of the 35 profiles have secretly liked you already, so a match pops up quickly. Reload whenever you like: swipes and matches are saved.

> [!NOTE]
> The demo runs on Render's free plan. After ~15 idle minutes it sleeps, so the first load can take up to a minute. Your data is safe either way.

<br/>

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🔒 Privacy by design</h4>
      Nothing in the API reveals who liked you. Every profile in the feed has the exact same shape, and the order is a hash shuffle that ignores swipe data.
    </td>
    <td width="50%" valign="top">
      <h4>👆 Natural swipe UX</h4>
      Touch and mouse drag with a rotating card, LIKE / NOPE stamps, a fly-off animation and the next card peeking underneath. Buttons and arrow keys too.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>⚡ Optimistic and resilient</h4>
      Swipes feel instant. If a request fails, the card rolls back and a toast explains what happened.
    </td>
    <td valign="top">
      <h4>🛡️ Idempotent swipes</h4>
      Double-taps and retries never create duplicates. The first decision wins, so a pass can never be flipped into a like.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>💾 Data that survives restarts</h4>
      SQLite file locally, hosted Turso (SQLite-compatible) in production, with the same schema and queries in both.
    </td>
    <td valign="top">
      <h4>🧪 Tested</h4>
      9 backend tests cover privacy, matching, idempotency, validation, persistence and the HTTP layer.
    </td>
  </tr>
</table>

<br/>

## 🚀 Quick start

> Requires **Node 22+**

```bash
git clone https://github.com/arsheen2244/coy-discover.git
cd coy-discover
npm install
npm start        # builds the frontend and serves app + API at http://localhost:3000
```

```bash
npm test         # run the backend tests
```

Data is stored in `data/coy.db`, which is created and seeded on first run. Use **Reset demo data** on the empty state to start over.

<details>
<summary><b>⚙️ Environment variables</b></summary>
<br/>

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `DB_FILE` | `data/coy.db` | Local SQLite file path |
| `TURSO_DATABASE_URL` | none | Hosted database (`libsql://…`). When set, it's used instead of the local file |
| `TURSO_AUTH_TOKEN` | none | Token for the hosted database. Keep it secret |

</details>

<br/>

## 🏗️ How it works

```mermaid
flowchart LR
    subgraph Browser["📱 Browser"]
        UI["React 19 SPA<br/>Discover · Matches"]
    end
    subgraph Server["🟢 Node.js HTTP server"]
        API["/feed · /swipe<br/>/matches · /reset"]
        SVC["Service layer<br/>validation + matching"]
    end
    subgraph Data["💾 SQLite (libSQL)"]
        LOCAL[("data/coy.db<br/>local dev")]
        TURSO[("Turso<br/>production")]
    end
    UI -- JSON --> API --> SVC
    SVC --> LOCAL
    SVC -. TURSO_DATABASE_URL .-> TURSO
```

### What happens on a swipe

```mermaid
sequenceDiagram
    autonumber
    participant U as 📱 You
    participant S as 🟢 Server
    participant D as 💾 Database
    U->>S: POST /swipe {targetId, "like"}
    S->>S: Validate id, direction, not self, profile exists
    S->>D: One write transaction
    Note over D: INSERT OR IGNORE swipe<br/>read my effective decision<br/>did they already like me?
    D-->>S: results
    alt both liked each other
        S-->>U: { match: true, profile }
        Note over U: 🎉 It's a match!
    else
        S-->>U: { match: false }
    end
```

Matches are **derived** from the `swipes` table (both directions are `like`) rather than stored separately, so they can never drift out of sync.

<br/>

## 🔌 API

| Method | Endpoint | Body | Returns |
|:---:|---|---|---|
| ![GET](https://img.shields.io/badge/GET-0ea5e9?style=flat-square) | `/feed` | none | Profiles you haven't swiped on, in a stable shuffled order |
| ![POST](https://img.shields.io/badge/POST-22c55e?style=flat-square) | `/swipe` | `{ targetId, direction: "like" \| "pass" }` | `{ match, duplicate, profile? }` |
| ![GET](https://img.shields.io/badge/GET-0ea5e9?style=flat-square) | `/matches` | none | Mutual likes, newest first |
| ![POST](https://img.shields.io/badge/POST-f59e0b?style=flat-square) | `/reset` | none | Re-seeds the demo data |

Errors come back as `{ "error": "…" }` with **400** (validation), **404** (unknown profile) or **405** (wrong method).

<br/>

## 🔒 Privacy guarantees

| Guarantee | How it's enforced |
|---|---|
| The feed never hints at who liked you | Identical fields for every profile and no `likedYou` flag. Order is a hash of ids, independent of swipes |
| A pass reveals nothing | `pass` always returns `match: false`, even on someone who liked you |
| Matches need both sides | `/matches` only returns pairs where **both** swipes are `like` |
| A swiped profile never comes back | `PRIMARY KEY (user_id, target_id)` plus a `NOT EXISTS` filter in the feed query |
| No double-counting, no flip-flopping | `INSERT OR IGNORE` with the first decision winning, all in one write transaction |
| Bad input is rejected cleanly | Self-swipe, unknown id, bad direction, non-integer id and malformed JSON all return clear errors |

<br/>

## 📁 Project structure

```text
coy-discover/
├── server/
│   ├── index.js        # HTTP server: routes, JSON, static files
│   ├── service.js      # Feed, swipe and match logic
│   ├── db.js           # Schema, connection (local file or Turso), seeding
│   └── seed.js         # 35 deterministic demo profiles
├── src/
│   ├── App.jsx         # Tab bar: Home · Discover
│   ├── Discover.jsx    # Swipe deck + match popup
│   ├── SwipeCard.jsx   # Drag physics, stamps, fly-off
│   ├── Matches.jsx     # Matches grid
│   ├── Photo.jsx       # Image with gradient + initial fallback
│   └── api.js          # Fetch helpers
├── test/api.test.js    # node:test suite
├── render.yaml         # One-click Render Blueprint
└── PART_A.md           # Feature suggestions for Coy
```

<br/>

## ☁️ Deploy for free (Render + Turso)

Render's free plan has no persistent disk, so a local SQLite file would be wiped on every restart. The fix is to keep the same SQLite data in **Turso's** free hosted database.

1. **Turso:** sign in at [turso.tech](https://turso.tech) (free, no card), create a database, then copy its `libsql://…` URL and create a token.
2. **Render:** choose **New → Blueprint**, pick this repo, and paste `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` when asked. [`render.yaml`](render.yaml) does the rest.

On first start, the app creates the tables and seeds the demo data.

<br/>

## 🗺️ What's next

- [ ] Real auth and per-user feeds (the service already takes a `userId`)
- [ ] Feed pagination
- [ ] Rate limiting on `/swipe`
- [ ] Undo last swipe
- [ ] Notify users about matches that happen while they're away

<br/>

<div align="center">
<sub>Built with React, Node.js and SQLite · Photos from <a href="https://picsum.photos">picsum.photos</a>, with a gradient fallback when offline</sub>
</div>
