// Deterministic mock data. The logged-in user is always ME_ID.
export const ME_ID = 1;

const FIRST = ['Aanya','Rohan','Meera','Kabir','Isha','Arjun','Diya','Vihaan','Saanvi','Aarav','Tara','Neil','Anika','Dev','Riya','Karan','Myra','Ishaan','Naina','Rahul','Zoya','Aditya','Kiara','Yash','Pooja','Sameer','Tanya','Varun','Sneha','Nikhil','Ira','Manav','Pari','Rehan','Shreya','Ayaan'];
const CITIES = ['IIT Delhi','BITS Pilani','Delhi University','Mumbai','Bengaluru','IIM Ahmedabad','Pune','Hyderabad','Christ University','Jadavpur University','Chennai','SRCC Delhi'];
const BIOS = [
  'Chai over coffee, always. Will judge your playlist.',
  'Weekend trekker, weekday overthinker.',
  'Probably editing a video or hunting for the best momos.',
  'Dog person. Terrible at texting back, great at showing up.',
  'Looking for someone to split fries with.',
  'Film buff. Ask me about my top 5 Nolan movies.',
  'I cook better than I code. Debatable.',
  'Sunsets, street food and bad puns.',
  'Training for a half marathon (slowly).',
  'Bookstore wanderer. Currently reading too many things at once.',
  'Will beat you at Mario Kart. Fight me.',
  'Introvert with extrovert friends.',
];
const INTERESTS = ['Music','Travel','Cricket','Photography','Cooking','Gaming','Hiking','Movies','Books','Fitness','Coding','Art','Dance','Anime','Coffee','Football','Poetry','Yoga','Standup','Startups'];

// tiny seeded PRNG so the seed is identical on every run
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildProfiles() {
  const rand = rng(42);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const profiles = [
    // id 1: the logged-in user
    { id: ME_ID, name: 'You', age: 21, photo: 'https://picsum.photos/seed/coy-me/600/800', bio: 'The logged-in demo user.', city: 'Delhi', interests: ['Music', 'Coding', 'Coffee'] },
  ];
  FIRST.forEach((name, i) => {
    const interests = new Set();
    while (interests.size < 3 + Math.floor(rand() * 2)) interests.add(pick(INTERESTS));
    profiles.push({
      id: i + 2,
      name,
      age: 19 + Math.floor(rand() * 8),
      photo: `https://picsum.photos/seed/coy-${i + 2}/600/800`,
      bio: pick(BIOS),
      city: pick(CITIES),
      interests: [...interests],
    });
  });
  return profiles;
}

// Profiles that have ALREADY liked the logged-in user (so matches are demo-able).
// Spread across the id range on purpose; the feed order is shuffled anyway.
export const LIKED_ME = [3, 5, 8, 12, 15, 19, 22, 27, 31, 35];
// A few who explicitly passed on the user, to show non-matches.
export const PASSED_ME = [4, 9, 17];
