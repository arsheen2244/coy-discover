import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { ME_ID, buildProfiles, LIKED_ME, PASSED_ME } from './seed.js';

export function openDb(file = 'data/coy.db') {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  db.exec(`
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
  `);
  const count = db.prepare('SELECT COUNT(*) AS n FROM profiles').get().n;
  if (count === 0) seed(db);
  return db;
}

export function seed(db) {
  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM swipes; DELETE FROM profiles;');
    const ins = db.prepare('INSERT INTO profiles (id,name,age,photo,bio,city,interests) VALUES (?,?,?,?,?,?,?)');
    for (const p of buildProfiles()) ins.run(p.id, p.name, p.age, p.photo, p.bio, p.city, JSON.stringify(p.interests));
    const sw = db.prepare('INSERT INTO swipes (user_id,target_id,direction,created_at) VALUES (?,?,?,?)');
    const t = Date.now() - 86_400_000;
    LIKED_ME.forEach((id, i) => sw.run(id, ME_ID, 'like', t + i));
    PASSED_ME.forEach((id, i) => sw.run(id, ME_ID, 'pass', t + i));
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
