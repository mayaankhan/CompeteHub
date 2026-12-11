export const wait = (ms = 400) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// May throw if the browser storage is full
export function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getCurrentUser() {
  return readJSON("ch_user", null);
}

// Example: userKey("saved") -> "ch_saved_u1"
export function userKey(name) {
  const user = getCurrentUser();
  if (!user) throw new Error("You must be logged in.");
  return `ch_${name}_${user.id || user.userId}`;
}

export function logActivity(text) {
  const key = userKey("activity");
  const list = readJSON(key, []);
  const entry = { id: `a${Date.now()}`, text, time: new Date().toISOString() };
  writeJSON(key, [entry, ...list].slice(0, 20));
}

// ---------- Platform-wide activity log (shown on the admin dashboard) ----------
const PLATFORM_KEY = "ch_platform_activity";

export function logPlatformActivity(text) {
  const list = readJSON(PLATFORM_KEY, []);
  const entry = {
    id: `p${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
    text,
    time: new Date().toISOString(),
  };
  writeJSON(PLATFORM_KEY, [entry, ...list].slice(0, 30));
}

export function getPlatformActivity() {
  return readJSON(PLATFORM_KEY, []);
}
