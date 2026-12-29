const KEY = "gale-achievements";
const STATS_KEY = "gale-ach-stats";

const CORE = [
  { id: "first_catch", title: "First Catch", desc: "Land any craft successfully", icon: "🚀" },
  { id: "level_5", title: "Steady Hand", desc: "Reach level 5", icon: "✋" },
  { id: "level_10", title: "Veteran Pilot", desc: "Reach level 10", icon: "🎖️" },
  { id: "level_20", title: "Orbital Ace", desc: "Reach level 20", icon: "🛰️" },
  { id: "score_500", title: "Half Grand", desc: "Score 500 points", icon: "⭐" },
  { id: "score_1500", title: "High Flyer", desc: "Score 1500 points", icon: "🌟" },
  { id: "score_3000", title: "Legend", desc: "Score 3000 points", icon: "💫" },
  { id: "perfect", title: "Feather Touch", desc: "Land with fall < 30 and drift < 20", icon: "🪶" },
  { id: "perfect_hard", title: "Silk Landing", desc: "Land with fall < 20 and drift < 12", icon: "🧵" },
  { id: "mythic_win", title: "Mythic Catch", desc: "Land on Mythic difficulty", icon: "🔥" },
  { id: "mythic_5", title: "Mythic Streak", desc: "Land 5 times on Mythic", icon: "🌋" },
  { id: "saturn", title: "Moonshot", desc: "Catch the Saturn V", icon: "🌕" },
  { id: "all_ships", title: "Fleet Commander", desc: "Land every craft type at least once", icon: "🛸" },
  { id: "streak_3", title: "Hat Trick", desc: "Land 3 times in a row", icon: "🎩" },
  { id: "streak_5", title: "On Fire", desc: "Land 5 times in a row", icon: "🔥" },
  { id: "streak_10", title: "Unstoppable", desc: "Land 10 times in a row", icon: "⚡" },
  { id: "fuel_saver", title: "Sipper", desc: "Land with more than 60% fuel left", icon: "⛽" },
  { id: "fuel_critical", title: "Fumes", desc: "Land with under 15% fuel", icon: "💨" },
  { id: "no_assist", title: "Hands On", desc: "Land on Medium or Mythic", icon: "🕹️" },
  { id: "night_owl", title: "Night Owl", desc: "Play with Light mode off", icon: "🌙" },
];

// 100 extra achievements — milestones, ships, counts, style landings
const EXTRA = [
  // Levels
  { id: "level_2", title: "Second Try", desc: "Reach level 2", icon: "2️⃣" },
  { id: "level_3", title: "Third Time", desc: "Reach level 3", icon: "3️⃣" },
  { id: "level_4", title: "Getting Comfortable", desc: "Reach level 4", icon: "4️⃣" },
  { id: "level_6", title: "Halfway Rookie", desc: "Reach level 6", icon: "6️⃣" },
  { id: "level_7", title: "Lucky Seven", desc: "Reach level 7", icon: "7️⃣" },
  { id: "level_8", title: "Eight Ball", desc: "Reach level 8", icon: "🎱" },
  { id: "level_9", title: "Almost Ten", desc: "Reach level 9", icon: "9️⃣" },
  { id: "level_12", title: "Dozen", desc: "Reach level 12", icon: "📦" },
  { id: "level_15", title: "Fifteen Strong", desc: "Reach level 15", icon: "💪" },
  { id: "level_25", title: "Quarter Century", desc: "Reach level 25", icon: "🥈" },
  { id: "level_30", title: "Thirty Club", desc: "Reach level 30", icon: "🥉" },
  { id: "level_40", title: "Forty Niner", desc: "Reach level 40", icon: "⛏️" },
  { id: "level_50", title: "Half Century", desc: "Reach level 50", icon: "🏅" },
  { id: "level_75", title: "Diamond Pilot", desc: "Reach level 75", icon: "💎" },
  { id: "level_100", title: "Centurion", desc: "Reach level 100", icon: "👑" },
  // Scores
  { id: "score_100", title: "Century", desc: "Score 100 points", icon: "💯" },
  { id: "score_250", title: "Quarter K", desc: "Score 250 points", icon: "📈" },
  { id: "score_750", title: "Three Quarters", desc: "Score 750 points", icon: "🎯" },
  { id: "score_1000", title: "Grand", desc: "Score 1000 points", icon: "🥇" },
  { id: "score_2000", title: "Double Grand", desc: "Score 2000 points", icon: "✨" },
  { id: "score_5000", title: "Five Grand", desc: "Score 5000 points", icon: "🌠" },
  { id: "score_10000", title: "Ten Grand", desc: "Score 10000 points", icon: "🌌" },
  // Streaks
  { id: "streak_2", title: "Back to Back", desc: "Land 2 times in a row", icon: "🔁" },
  { id: "streak_4", title: "Four in a Row", desc: "Land 4 times in a row", icon: "4️⃣" },
  { id: "streak_7", title: "Lucky Streak", desc: "Land 7 times in a row", icon: "🍀" },
  { id: "streak_15", title: "Hot Streak", desc: "Land 15 times in a row", icon: "🌡️" },
  { id: "streak_20", title: "Unbreakable", desc: "Land 20 times in a row", icon: "🛡️" },
  { id: "streak_25", title: "Iron Will", desc: "Land 25 times in a row", icon: "⚙️" },
  // Total lands
  { id: "lands_5", title: "Five Down", desc: "Land 5 times total", icon: "5️⃣" },
  { id: "lands_10", title: "Ten Landings", desc: "Land 10 times total", icon: "🔟" },
  { id: "lands_25", title: "Regular", desc: "Land 25 times total", icon: "📅" },
  { id: "lands_50", title: "Frequent Flyer", desc: "Land 50 times total", icon: "✈️" },
  { id: "lands_100", title: "Centurion Landings", desc: "Land 100 times total", icon: "🏛️" },
  { id: "lands_200", title: "Addicted", desc: "Land 200 times total", icon: "🧲" },
  { id: "lands_500", title: "Lifestyle", desc: "Land 500 times total", icon: "🏠" },
  // Perfect counts
  { id: "perfect_3", title: "Soft Trio", desc: "3 perfect landings", icon: "🫧" },
  { id: "perfect_5", title: "Soft Five", desc: "5 perfect landings", icon: "☁️" },
  { id: "perfect_10", title: "Cloud Nine", desc: "10 perfect landings", icon: "☁️" },
  { id: "perfect_25", title: "Pillow Pilot", desc: "25 perfect landings", icon: "🛏️" },
  { id: "silk_3", title: "Silk Trio", desc: "3 silk landings", icon: "🪡" },
  { id: "silk_5", title: "Silk Five", desc: "5 silk landings", icon: "🎀" },
  { id: "silk_10", title: "Master Weaver", desc: "10 silk landings", icon: "🕸️" },
  // Mythic
  { id: "mythic_2", title: "Mythic Pair", desc: "Land twice on Mythic", icon: "2️⃣" },
  { id: "mythic_3", title: "Mythic Triple", desc: "Land 3 times on Mythic", icon: "3️⃣" },
  { id: "mythic_10", title: "Mythic Ten", desc: "Land 10 times on Mythic", icon: "🔟" },
  { id: "mythic_25", title: "Mythic Legend", desc: "Land 25 times on Mythic", icon: "👹" },
  { id: "mythic_50", title: "Mythic God", desc: "Land 50 times on Mythic", icon: "⚡" },
  // Ships
  { id: "booster_land", title: "Booster Buddy", desc: "Land the Booster", icon: "🚀" },
  { id: "ship_land", title: "Ship Shape", desc: "Land the Ship", icon: "🚢" },
  { id: "srb_land", title: "Solid Rocket", desc: "Land the Rocket Booster", icon: "🧨" },
  { id: "booster_5", title: "Booster Fan", desc: "Land Booster 5 times", icon: "🚀" },
  { id: "ship_5", title: "Ship Fan", desc: "Land Ship 5 times", icon: "🚢" },
  { id: "saturn_5", title: "Saturn Fan", desc: "Land Saturn V 5 times", icon: "🌕" },
  { id: "srb_5", title: "SRB Fan", desc: "Land Rocket Booster 5 times", icon: "🧨" },
  { id: "booster_10", title: "Booster Ace", desc: "Land Booster 10 times", icon: "🚀" },
  { id: "ship_10", title: "Ship Ace", desc: "Land Ship 10 times", icon: "🚢" },
  { id: "saturn_10", title: "Saturn Ace", desc: "Land Saturn V 10 times", icon: "🌕" },
  { id: "srb_10", title: "SRB Ace", desc: "Land Rocket Booster 10 times", icon: "🧨" },
  // Fuel / style
  { id: "fuel_80", title: "Full Tank", desc: "Land with more than 80% fuel", icon: "🛢️" },
  { id: "fuel_90", title: "Barely Burned", desc: "Land with more than 90% fuel", icon: "💚" },
  { id: "fuel_5", title: "Running on Empty", desc: "Land with under 5% fuel", icon: "☠️" },
  { id: "fuel_10", title: "Close Call", desc: "Land with under 10% fuel", icon: "😰" },
  { id: "slow_fall", title: "Gentle Descent", desc: "Land with fall under 40", icon: "🍃" },
  { id: "still", title: "Dead Still", desc: "Land with drift under 10", icon: "🧊" },
  { id: "zero_drift", title: "Laser Align", desc: "Land with drift under 5", icon: "🎯" },
  { id: "hover", title: "Hover King", desc: "Land with fall under 15", icon: "👑" },
  // Difficulty
  { id: "medium_win", title: "Medium Rare", desc: "Land on Medium difficulty", icon: "🍖" },
  { id: "medium_5", title: "Medium Pro", desc: "Land 5 times on Medium", icon: "📈" },
  { id: "medium_10", title: "Medium Master", desc: "Land 10 times on Medium", icon: "🎓" },
  { id: "easy_10", title: "Easy Does It", desc: "Land 10 times on Easy", icon: "😌" },
  { id: "easy_50", title: "Easy Rider", desc: "Land 50 times on Easy", icon: "🛵" },
  // Crashes / resilience
  { id: "crash_1", title: "Ouch", desc: "Crash once (it happens)", icon: "💥" },
  { id: "crash_5", title: "Learning Curve", desc: "Crash 5 times", icon: "📉" },
  { id: "crash_25", title: "Scrap Heap", desc: "Crash 25 times", icon: "🔧" },
  { id: "comeback", title: "Comeback Kid", desc: "Land after a crash (streak reset then win)", icon: "🔄" },
  // Multiplayer extras
  // Misc / fun
  { id: "first_points", title: "On the Board", desc: "Score any points", icon: "📋" },
  { id: "windy", title: "Windy Day", desc: "Land while wind strength is 20+", icon: "🌬️" },
  { id: "calm_air", title: "Still Air", desc: "Land with wind under 5", icon: "🧘" },
  { id: "points_big", title: "Big Haul", desc: "Earn 100+ points on a single landing", icon: "💰" },
  { id: "points_huge", title: "Jackpot", desc: "Earn 200+ points on a single landing", icon: "🎰" },
  { id: "light_mode_off_land", title: "Full Effects", desc: "Land with Light mode off", icon: "💡" },
  { id: "day_one", title: "Day One", desc: "Play and land on your first session", icon: "🌅" },
  { id: "persistent", title: "Persistent", desc: "Unlock 10 achievements", icon: "🔓" },
  { id: "collector", title: "Collector", desc: "Unlock 25 achievements", icon: "📚" },
  { id: "hoarder", title: "Hoarder", desc: "Unlock 50 achievements", icon: "🗄️" },
  { id: "completionist", title: "Completionist", desc: "Unlock 100 achievements", icon: "🏁" },
  { id: "almost_all", title: "Nearly There", desc: "Unlock 110 achievements", icon: "👀" },
  { id: "level_60", title: "Sixty Strong", desc: "Reach level 60", icon: "6️⃣" },
  { id: "level_90", title: "Ninety Nine Almost", desc: "Reach level 90", icon: "9️⃣" },
  { id: "score_4000", title: "Four Grand", desc: "Score 4000 points", icon: "💎" },
  { id: "score_7500", title: "Seven Five", desc: "Score 7500 points", icon: "🌟" },
  { id: "streak_30", title: "Thirty Streak", desc: "Land 30 times in a row", icon: "🧱" },
  { id: "lands_75", title: "Seventy Five Lands", desc: "Land 75 times total", icon: "7️⃣" },
  { id: "perfect_50", title: "Soft Fifty", desc: "50 perfect landings", icon: "🕊️" },
  { id: "mythic_perfect", title: "Mythic Soft", desc: "Perfect landing on Mythic", icon: "🔮" },
];

const DEFS = [...CORE, ...EXTRA];

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
}
function loadStats() {
  try {
    return Object.assign({
      lands: 0, perfects: 0, silks: 0, mythic: 0, medium: 0, easy: 0,
      crashes: 0, ships: [0, 0, 0, 0], totalUnlocks: 0,
      hadCrash: false,
    }, JSON.parse(localStorage.getItem(STATS_KEY) || "{}"));
  } catch {
    return { lands: 0, perfects: 0, silks: 0, mythic: 0, medium: 0, easy: 0, crashes: 0, ships: [0, 0, 0, 0], totalUnlocks: 0, hadCrash: false };
  }
}
function saveStats(s) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch {}
}

let unlocked = load();
let stats = loadStats();
let streak = 0;
const listeners = new Set();

export function getAchievements() {
  return DEFS.map((d) => ({ ...d, unlocked: !!unlocked[d.id], at: unlocked[d.id] || null }));
}
export function onAchievement(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function unlock(id) {
  if (unlocked[id]) return false;
  unlocked[id] = Date.now();
  save(unlocked);
  stats.totalUnlocks = Object.keys(unlocked).length;
  saveStats(stats);
  // meta achievements
  if (stats.totalUnlocks >= 10) unlock("persistent");
  if (stats.totalUnlocks >= 25) unlock("collector");
  if (stats.totalUnlocks >= 50) unlock("hoarder");
  if (stats.totalUnlocks >= 100) unlock("completionist");
  if (stats.totalUnlocks >= 110) unlock("almost_all");
  const def = DEFS.find((d) => d.id === id);
  if (def) listeners.forEach((fn) => fn(def));
  return true;
}

function checkLevel(level) {
  const map = { 2: "level_2", 3: "level_3", 4: "level_4", 5: "level_5", 6: "level_6", 7: "level_7", 8: "level_8", 9: "level_9", 10: "level_10", 12: "level_12", 15: "level_15", 20: "level_20", 25: "level_25", 30: "level_30", 40: "level_40", 50: "level_50", 75: "level_75", 60: "level_60", 90: "level_90", 100: "level_100" };
  Object.keys(map).forEach((n) => { if (level >= +n) unlock(map[n]); });
}
function checkScore(score) {
  const map = { 100: "score_100", 250: "score_250", 500: "score_500", 750: "score_750", 1000: "score_1000", 1500: "score_1500", 2000: "score_2000", 3000: "score_3000", 4000: "score_4000", 5000: "score_5000", 7500: "score_7500", 10000: "score_10000" };
  Object.keys(map).forEach((n) => { if (score >= +n) unlock(map[n]); });
}
function checkStreak(s) {
  const map = { 2: "streak_2", 3: "streak_3", 4: "streak_4", 5: "streak_5", 7: "streak_7", 10: "streak_10", 15: "streak_15", 20: "streak_20", 25: "streak_25", 30: "streak_30" };
  Object.keys(map).forEach((n) => { if (s >= +n) unlock(map[n]); });
}
function checkLands(n) {
  const map = { 5: "lands_5", 10: "lands_10", 25: "lands_25", 50: "lands_50", 75: "lands_75", 100: "lands_100", 200: "lands_200", 500: "lands_500" };
  Object.keys(map).forEach((k) => { if (n >= +k) unlock(map[k]); });
}

export function reportOutcome(g, mode, calm) {
  if (g.state === 2) {
    const wasBroken = stats.hadCrash;
    stats.hadCrash = false;
    streak += 1;
    stats.lands += 1;
    unlock("first_catch");
    unlock("day_one");
    if (g.score > 0) unlock("first_points");
    checkLevel(g.level);
    checkScore(g.score);
    checkStreak(streak);
    checkLands(stats.lands);
    if (g.points >= 100) unlock("points_big");
    if (g.points >= 200) unlock("points_huge");

    if (mode === 0) { stats.easy += 1; if (stats.easy >= 10) unlock("easy_10"); if (stats.easy >= 50) unlock("easy_50"); }
    if (mode === 1) { unlock("medium_win"); unlock("no_assist"); stats.medium += 1; if (stats.medium >= 5) unlock("medium_5"); if (stats.medium >= 10) unlock("medium_10"); }
    if (mode === 2) {
      unlock("mythic_win"); unlock("no_assist");
      stats.mythic += 1;
      if (stats.mythic >= 2) unlock("mythic_2");
      if (stats.mythic >= 3) unlock("mythic_3");
      if (stats.mythic >= 5) unlock("mythic_5");
      if (stats.mythic >= 10) unlock("mythic_10");
      if (stats.mythic >= 25) unlock("mythic_25");
      if (stats.mythic >= 50) unlock("mythic_50");
    }

    const shipIdx = (g.level - 1) % 4;
    stats.ships[shipIdx] = (stats.ships[shipIdx] || 0) + 1;
    const shipIds = ["booster_land", "ship_land", "saturn", "srb_land"];
    unlock(shipIds[shipIdx]);
    const counts = stats.ships;
    if (counts[0] >= 5) unlock("booster_5"); if (counts[0] >= 10) unlock("booster_10");
    if (counts[1] >= 5) unlock("ship_5"); if (counts[1] >= 10) unlock("ship_10");
    if (counts[2] >= 5) unlock("saturn_5"); if (counts[2] >= 10) unlock("saturn_10");
    if (counts[3] >= 5) unlock("srb_5"); if (counts[3] >= 10) unlock("srb_10");
    if (counts.every((c) => c >= 1)) unlock("all_ships");

    const drift = Math.hypot(g.vx, g.vz);
    if (g.vy < 40) unlock("slow_fall");
    if (g.vy < 15) unlock("hover");
    if (drift < 10) unlock("still");
    if (drift < 5) unlock("zero_drift");
    if (g.vy < 30 && drift < 20) {
      unlock("perfect");
      if (mode === 2) unlock("mythic_perfect");
      stats.perfects += 1;
      if (stats.perfects >= 3) unlock("perfect_3");
      if (stats.perfects >= 5) unlock("perfect_5");
      if (stats.perfects >= 10) unlock("perfect_10");
      if (stats.perfects >= 25) unlock("perfect_25");
      if (stats.perfects >= 50) unlock("perfect_50");
    }
    if (g.vy < 20 && drift < 12) {
      unlock("perfect_hard");
      stats.silks += 1;
      if (stats.silks >= 3) unlock("silk_3");
      if (stats.silks >= 5) unlock("silk_5");
      if (stats.silks >= 10) unlock("silk_10");
    }
    if (g.fuel > 60) unlock("fuel_saver");
    if (g.fuel > 80) unlock("fuel_80");
    if (g.fuel > 90) unlock("fuel_90");
    if (g.fuel < 15) unlock("fuel_critical");
    if (g.fuel < 10) unlock("fuel_10");
    if (g.fuel < 5) unlock("fuel_5");
    if (Math.abs(g.wind) >= 20) unlock("windy");
    if (Math.abs(g.wind) < 5) unlock("calm_air");
    if (!calm) { unlock("night_owl"); unlock("light_mode_off_land"); }
    if (wasBroken) unlock("comeback");
    saveStats(stats);
  } else if (g.state >= 3) {
    streak = 0;
    stats.crashes += 1;
    stats.hadCrash = true;
    unlock("crash_1");
    if (stats.crashes >= 5) unlock("crash_5");
    if (stats.crashes >= 25) unlock("crash_25");
    saveStats(stats);
  }
}

export const ACHIEVEMENT_DEFS = DEFS;
