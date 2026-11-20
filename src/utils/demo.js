// Demo mode: lets visitors explore the app without an account.
// When active, every axiosInstance request is answered locally with fake data
// instead of hitting the backend. The demo starts with the same profile-setup
// steps as a real sign up, and the profile entered there is used everywhere.
import sampleProfiles from "../data/profiles.json";

const DEMO_KEY = "demoMode";
const PROFILE_KEY = "demoProfile"; // profile entered during demo setup
const PHOTOS_KEY = "demoPhotos"; // its photos (data URLs, session only)
const CHATS_KEY = "demoChats"; // messages sent during the demo
export const DEMO_USER_ID = "demo-user";

const SETUP_KEYS = [
  "profile_current_step",
  "profile_name",
  "profile_age",
  "profile_gender",
  "profile_interests",
  "profile_lifestyle",
  "profile_rules_agreed",
];

export const isDemo = () => localStorage.getItem(DEMO_KEY) === "true";

export const startDemo = () => {
  localStorage.setItem(DEMO_KEY, "true");
  localStorage.setItem("user", JSON.stringify(DEMO_USER_ID));
  [...SETUP_KEYS, "matchData", PROFILE_KEY, `hiddenUsers:"${DEMO_USER_ID}"`, `unreadCounts:"${DEMO_USER_ID}"`, `lastRandomSpin:"${DEMO_USER_ID}"`].forEach((k) =>
    localStorage.removeItem(k)
  );
  try {
    [PHOTOS_KEY, CHATS_KEY, "demoUnreadSeeded", "demoPinged"].forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // storage blocked: demo still works, just without saved photos/chats
  }
};

export const endDemo = () => {
  [DEMO_KEY, "matchData", PROFILE_KEY, `hiddenUsers:"${DEMO_USER_ID}"`, `unreadCounts:"${DEMO_USER_ID}"`, `lastRandomSpin:"${DEMO_USER_ID}"`].forEach((k) =>
    localStorage.removeItem(k)
  );
  try {
    [PHOTOS_KEY, CHATS_KEY, "demoUnreadSeeded", "demoPinged"].forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // ignore
  }
};

// ---- small storage helpers ----
const readJSON = (store, key, fallback) => {
  try {
    return JSON.parse(store.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const writeJSON = (store, key, value) => {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // too big or blocked: keep going without saving
  }
};

const fileToDataUrl = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });

// ---- the demo user's own profile ----
const DEFAULT_PHOTO =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80";

function getMyProfile() {
  const saved = readJSON(localStorage, PROFILE_KEY, {});
  const photos = readJSON(sessionStorage, PHOTOS_KEY, null);
  return {
    id: DEMO_USER_ID,
    name: "Demo User",
    age: 21,
    gender: "male",
    about: "Just exploring Love-Link in demo mode 👀",
    branch: "💻 CSE",
    ...saved,
    photos: (photos?.length ? photos : [DEFAULT_PHOTO]).map((src) => ({ base64: src, url: src })),
  };
}

async function saveMyProfile(formData) {
  const blob = formData?.get?.("profile");
  if (blob) {
    try {
      const data = JSON.parse(await blob.text());
      const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== "" && v != null));
      writeJSON(localStorage, PROFILE_KEY, { ...readJSON(localStorage, PROFILE_KEY, {}), ...clean });
    } catch {
      // ignore bad profile data
    }
  }
  const files = formData?.getAll?.("images") || [];
  if (files.length) {
    const added = (await Promise.all(files.map(fileToDataUrl))).filter(Boolean);
    const current = readJSON(sessionStorage, PHOTOS_KEY, []);
    writeJSON(sessionStorage, PHOTOS_KEY, [...current, ...added].slice(0, 6));
  }
  return getMyProfile();
}

function deleteMyPhoto(imageUrl) {
  const name = String(imageUrl || "").split("/").pop();
  const current = readJSON(sessionStorage, PHOTOS_KEY, []);
  writeJSON(sessionStorage, PHOTOS_KEY, current.filter((src) => !src.endsWith(name)));
}

// ---- other people ----
const photosAsBase64 = (images) => images.map((src) => ({ base64: src, url: src }));
const photosAsUrl = (images) => images.map((src) => ({ url: src }));

const toApiProfile = (p, photoShape = photosAsBase64) => ({
  id: p.id,
  name: p.name,
  age: p.age,
  gender: p.gender,
  about: p.bio,
  bio: p.bio,
  interests: p.interests,
  zodiacSign: p.zodiac,
  branch: ["💻 CSE", "🤖 AI/ML", "🖥 IT", "🔧 ECE", "BBA", "BCA"][p.id % 6],
  photos: photoShape(p.images || []),
});

// People of the opposite gender to the demo user
const others = () => {
  const mine = String(getMyProfile().gender || "").toLowerCase();
  const list = sampleProfiles.filter((p) => p.gender !== mine);
  return list.length ? list : sampleProfiles;
};

// "When" for demo activity: 1st item = 2h ago, then 9h, 1d, 3d…
const HOURS_AGO = [2, 9, 26, 75, 170];
const when = (i) => new Date(Date.now() - HOURS_AGO[i % HOURS_AGO.length] * 3600000).toISOString();

const page = (content) => ({ content, totalPages: 1, number: 0, last: true });

// ---- chats ----
const OPENERS = [
  ["Hey! Saw you also like coding 😄", "Haha yes! What are you building?", "A tiny game. Coffee sometime? ☕"],
  ["Your bio made me laugh 😂", "Glad someone gets my humour!"],
  ["Hi! Which branch are you in?"],
];
const MINUTES_AGO = [[30, 28, 25], [120, 95], [300]];

function chatHistory(otherId) {
  const idx = others().findIndex((p) => String(p.id) === String(otherId));
  const lines = OPENERS[idx] || [];
  const now = Date.now();
  const base = lines.map((content, i) => ({
    content,
    senderId: i % 2 === 0 ? String(otherId) : DEMO_USER_ID,
    timestamp: new Date(now - (MINUTES_AGO[idx]?.[i] ?? 60) * 60000).toISOString(),
  }));
  const sent = readJSON(sessionStorage, CHATS_KEY, {})[otherId] || [];
  return [...base, ...sent];
}

// Called by the chat page so demo messages survive switching pages
export function saveDemoMessage(otherId, msg) {
  const all = readJSON(sessionStorage, CHATS_KEY, {});
  all[otherId] = [...(all[otherId] || []), msg];
  writeJSON(sessionStorage, CHATS_KEY, all);
}

function matchesList() {
  return others()
    .slice(0, 5)
    .map((p, i) => {
      const history = chatHistory(p.id);
      const last = history[history.length - 1];
      return {
        ...toApiProfile(p, photosAsUrl),
        matchedAt: when(i + 1),
        lastMessage: last ? { content: last.content, timestamp: last.timestamp, mine: last.senderId === DEMO_USER_ID } : null,
        unread: last && last.senderId !== DEMO_USER_ID ? (i === 0 ? 2 : 1) : 0,
      };
    });
}

// Returns response data for a request
async function route(method, url, config) {
  const path = url.replace(/^\/?/, "/").split("?")[0];

  if (method === "get") {
    if (path === "/admin/public/maintenance") return { maintenanceMode: false };
    if (path.startsWith("/users/")) return { id: DEMO_USER_ID, isVerified: true, isBanned: false, isAdmin: false };
    if (path === "/user-profiles/browse") return page(others().map((p) => toApiProfile(p)));
    if (path.startsWith("/user-profiles/")) return getMyProfile();
    if (path === "/actions/received") return page(others().slice(0, 4).map((p, i) => ({ ...toApiProfile(p), likedAt: when(i) })));
    if (path === "/actions/sent") return page(others().slice(2, 4).map((p, i) => ({ ...toApiProfile(p), likedAt: when(i + 1) })));
    if (path === "/actions/superlikes/top")
      return page(others().slice(1, 3).map((p, i) => ({ ...toApiProfile(p), superlikeCount: 5 - i, likedAt: when(i) })));
    if (path === "/actions/matches") return page(matchesList());
    if (path === "/actions/matchReceived") return page(others().slice(3, 5).map((p, i) => ({ ...toApiProfile(p), likedAt: when(i) })));
    if (path === "/actions/matchSent") return page([]);
    if (path === "/actions/randomMatches") return page(others().slice(0, 1).map((p) => toApiProfile(p)));
    if (path === "/chat/history") return page(chatHistory(config?.params?.user2));
    return page([]);
  }

  // Writes: pretend they succeeded.
  if (path === "/user-profiles" && method === "post") return saveMyProfile(config?.data);
  if (path === "/user-profiles/image") {
    try {
      const body = typeof config?.data === "string" ? JSON.parse(config.data) : config?.data;
      deleteMyPhoto(body?.imageUrl);
    } catch {
      // ignore
    }
    return { message: "deleted" };
  }
  if (path === "/actions/random-match") {
    const list = others();
    return toApiProfile(list[Math.floor(Math.random() * list.length)]);
  }
  // Report / block / unmatch: nothing to store on the "server" in demo
  if (path === "/reports" || path.startsWith("/users/block/")) return { message: "ok (demo)" };
  if (method === "delete" && path.startsWith("/actions/match/")) return { message: "unmatched (demo)" };
  if (path.startsWith("/actions/match/")) return { message: "ok (demo)" }; // random-match approve/reject
  if (path.startsWith("/actions/")) {
    // Every 3rd swipe is a "match" so the popup can be seen.
    route.swipes = (route.swipes || 0) + 1;
    return { message: route.swipes % 3 === 0 ? "It's a match!" : "Action saved" };
  }
  return { message: "ok (demo)" };
}

// Axios adapter that answers requests locally.
export const demoAdapter = async (config) => {
  await new Promise((r) => setTimeout(r, 250)); // feel like a network call
  return {
    data: await route((config.method || "get").toLowerCase(), config.url || "", config),
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: {},
  };
};

// Unread counts to start the demo with ({ [matchId]: count })
export function demoUnreadSeed() {
  const seed = {};
  matchesList().forEach((m) => {
    if (m.unread) seed[String(m.id)] = m.unread;
  });
  return seed;
}

// A fake incoming message from one of your matches (to show alerts in the demo)
export function demoIncoming() {
  const list = others().slice(0, 5);
  const p = list[1] || list[0];
  if (!p) return null;
  const msg = {
    content: "Hey! Are you free this weekend? 😊",
    senderId: String(p.id),
    timestamp: new Date().toISOString(),
  };
  saveDemoMessage(p.id, msg);
  return { ...msg, name: p.name };
}

export const demoReply = () => {
  const replies = ["Haha nice 😄", "Tell me more!", "That sounds fun 💕", "This is a demo chat 😉"];
  return replies[Math.floor(Math.random() * replies.length)];
};
