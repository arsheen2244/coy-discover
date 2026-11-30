import { ME_ID } from './seed.js';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const toProfile = (r) => ({
  id: r.id, name: r.name, age: r.age, photo: r.photo, bio: r.bio, city: r.city,
  interests: JSON.parse(r.interests),
});

// Deterministic per-user shuffle. Without it, ordering by id/insert time could
// let someone infer who liked them. The order depends only on ids, never on swipe data.
function hash(n, salt) {
  let x = (n * 2654435761 + salt * 40503) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x45d9f3b) >>> 0; x ^= x >>> 16;
  return x;
}

const SEL_UNSWIPED = `
  SELECT p.* FROM profiles p
  WHERE p.id <> ?
    AND NOT EXISTS (SELECT 1 FROM swipes s WHERE s.user_id = ? AND s.target_id = p.id)`;
const SEL_MATCHES = `
  SELECT p.*, MAX(a.created_at, b.created_at) AS matched_at
  FROM swipes a
  JOIN swipes b ON b.user_id = a.target_id AND b.target_id = a.user_id AND b.direction = 'like'
  JOIN profiles p ON p.id = a.target_id
  WHERE a.user_id = ? AND a.direction = 'like'
  ORDER BY matched_at DESC`;

export function createService(db, userId = ME_ID) {
  return {
    /** Profiles not yet swiped on. Response shape is identical for every profile:
     *  nothing here (field, order, count) reveals who already liked the user. */
    async feed() {
      const { rows } = await db.execute({ sql: SEL_UNSWIPED, args: [userId, userId] });
      return [...rows]
        .sort((a, b) => hash(a.id, userId) - hash(b.id, userId))
        .map(toProfile);
    },

    /** Records a like/pass. Returns { match, duplicate, profile? }. Idempotent per target. */
    async swipe(targetId, direction) {
      if (!Number.isInteger(targetId)) throw new HttpError(400, 'targetId must be an integer');
      if (direction !== 'like' && direction !== 'pass') throw new HttpError(400, "direction must be 'like' or 'pass'");
      if (targetId === userId) throw new HttpError(400, 'You cannot swipe on yourself');
      const { rows: [target] } = await db.execute({ sql: 'SELECT * FROM profiles WHERE id = ?', args: [targetId] });
      if (!target) throw new HttpError(404, 'Profile not found');

      // One write batch = one transaction: record the swipe and check for a reciprocal like atomically.
      // INSERT OR IGNORE makes the first swipe win; a retry or double-tap never flips or double-counts.
      const [ins, mine, theirs] = await db.batch([
        { sql: 'INSERT OR IGNORE INTO swipes (user_id,target_id,direction,created_at) VALUES (?,?,?,?)', args: [userId, targetId, direction, Date.now()] },
        { sql: 'SELECT direction FROM swipes WHERE user_id = ? AND target_id = ?', args: [userId, targetId] },
        { sql: "SELECT 1 FROM swipes WHERE user_id = ? AND target_id = ? AND direction = 'like'", args: [targetId, userId] },
      ], 'write');
      const duplicate = ins.rowsAffected === 0;
      const match = mine.rows[0].direction === 'like' && theirs.rows.length > 0;
      return { match, duplicate, ...(match ? { profile: toProfile(target) } : {}) };
    },

    async matches() {
      const { rows } = await db.execute({ sql: SEL_MATCHES, args: [userId] });
      return rows.map((r) => ({ ...toProfile(r), matchedAt: r.matched_at }));
    },
  };
}
