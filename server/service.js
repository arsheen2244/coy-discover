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

export function createService(db, userId = ME_ID) {
  const selUnswiped = db.prepare(`
    SELECT p.* FROM profiles p
    WHERE p.id <> ?
      AND NOT EXISTS (SELECT 1 FROM swipes s WHERE s.user_id = ? AND s.target_id = p.id)
  `);
  const selProfile = db.prepare('SELECT * FROM profiles WHERE id = ?');
  const selSwipe = db.prepare('SELECT direction FROM swipes WHERE user_id = ? AND target_id = ?');
  const insSwipe = db.prepare('INSERT INTO swipes (user_id,target_id,direction,created_at) VALUES (?,?,?,?)');
  const selTheyLikedMe = db.prepare("SELECT 1 FROM swipes WHERE user_id = ? AND target_id = ? AND direction = 'like'");
  const selMatches = db.prepare(`
    SELECT p.*, MAX(a.created_at, b.created_at) AS matched_at
    FROM swipes a
    JOIN swipes b ON b.user_id = a.target_id AND b.target_id = a.user_id AND b.direction = 'like'
    JOIN profiles p ON p.id = a.target_id
    WHERE a.user_id = ? AND a.direction = 'like'
    ORDER BY matched_at DESC
  `);

  return {
    /** Profiles not yet swiped on. Response shape is identical for every profile:
     *  nothing here (field, order, count) reveals who already liked the user. */
    feed() {
      return selUnswiped.all(userId, userId)
        .sort((a, b) => hash(a.id, userId) - hash(b.id, userId))
        .map(toProfile);
    },

    /** Records a like/pass. Returns { match, profile? }. Idempotent per target. */
    swipe(targetId, direction) {
      if (!Number.isInteger(targetId)) throw new HttpError(400, 'targetId must be an integer');
      if (direction !== 'like' && direction !== 'pass') throw new HttpError(400, "direction must be 'like' or 'pass'");
      if (targetId === userId) throw new HttpError(400, 'You cannot swipe on yourself');
      const target = selProfile.get(targetId);
      if (!target) throw new HttpError(404, 'Profile not found');

      db.exec('BEGIN IMMEDIATE'); // atomic: record swipe + check reciprocal like
      try {
        const existing = selSwipe.get(userId, targetId);
        let duplicate = false;
        if (existing) {
          duplicate = true; // first swipe wins; never flips or double-counts
        } else {
          insSwipe.run(userId, targetId, direction, Date.now());
        }
        const effective = existing ? existing.direction : direction;
        const match = effective === 'like' && !!selTheyLikedMe.get(targetId, userId);
        db.exec('COMMIT');
        return { match, duplicate, ...(match ? { profile: toProfile(target) } : {}) };
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },

    matches() {
      return selMatches.all(userId).map((r) => ({ ...toProfile(r), matchedAt: r.matched_at }));
    },
  };
}
