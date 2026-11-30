import { createClient } from '@libsql/client';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ME_ID, buildProfiles, LIKED_ME, PASSED_ME } from './seed.js';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    photo TEXT NOT NULL,
    bio TEXT NOT NULL,
    city TEXT NOT NULL,
    interests TEXT NOT NULL            -- JSON array
  );
  CREATE TABLE IF NOT EXISTS swipes (
    user_id   INTEGER NOT NULL REFERENCES profiles(id),
    target_id INTEGER NOT NULL REFERENCES profiles(id),
    direction TEXT NOT NULL CHECK (direction IN ('like','pass')),
    created_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, target_id),   -- one swipe per pair: a profile never reappears
    CHECK (user_id <> target_id)
  );
  CREATE INDEX IF NOT EXISTS idx_swipes_target ON swipes(target_id, direction);
`;

/**
 * Opens the database. `target` is either a hosted libSQL/Turso URL (libsql://…),
 * ':memory:', or a local file path. Hosted is used in production so data survives
 * restarts on hosts without a persistent disk (e.g. Render's free plan).
 */
export async function openDb(target = 'data/coy.db', authToken) {
  let url = target;
  const remote = /^(libsql|https?|wss?):/.test(target);
  if (!remote && target !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
    url = pathToFileURL(path.resolve(target)).href;
  }
  const db = createClient({ url, authToken });
  if (!remote && target !== ':memory:') await db.execute('PRAGMA journal_mode = WAL');
  await db.executeMultiple(SCHEMA);
  const { rows } = await db.execute('SELECT COUNT(*) AS n FROM profiles');
  if (Number(rows[0].n) === 0) await seed(db);
  return db;
}

/** (Re)seeds the demo data atomically: one write batch runs as a single transaction. */
export async function seed(db) {
  const t = Date.now() - 86_400_000;
  const ins = 'INSERT INTO profiles (id,name,age,photo,bio,city,interests) VALUES (?,?,?,?,?,?,?)';
  const sw = 'INSERT INTO swipes (user_id,target_id,direction,created_at) VALUES (?,?,?,?)';
  await db.batch([
    'DELETE FROM swipes',
    'DELETE FROM profiles',
    ...buildProfiles().map((p) => ({ sql: ins, args: [p.id, p.name, p.age, p.photo, p.bio, p.city, JSON.stringify(p.interests)] })),
    ...LIKED_ME.map((id, i) => ({ sql: sw, args: [id, ME_ID, 'like', t + i] })),
    ...PASSED_ME.map((id, i) => ({ sql: sw, args: [id, ME_ID, 'pass', t + i] })),
  ], 'write');
}
