// Demo mode: lets visitors explore the app without an account.
// When active, every axiosInstance request is answered locally with fake data
// instead of hitting the backend.
import sampleProfiles from "../data/profiles.json";

const DEMO_KEY = "demoMode";
export const DEMO_USER_ID = "demo-user";

export const isDemo = () => localStorage.getItem(DEMO_KEY) === "true";

export const startDemo = () => {
  localStorage.setItem(DEMO_KEY, "true");
  localStorage.setItem("user", JSON.stringify(DEMO_USER_ID));
  localStorage.removeItem("matchData");
};

export const endDemo = () => {
  localStorage.removeItem(DEMO_KEY);
  localStorage.removeItem("matchData");
};

// ---- Fake data ----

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
  branch: "B.Tech",
  photos: photoShape(p.images || []),
});

const myProfile = {
  id: DEMO_USER_ID,
  name: "Demo User",
  age: 21,
  gender: "male",
  about: "Just exploring Love-Link in demo mode 👀",
  interests: ["Music", "Travel", "Coding"],
  zodiacSign: "♌ Leo",
  photos: photosAsBase64([
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
  ]),
};

const page = (content) => ({
  content,
  totalPages: 1,
  number: 0,
  last: true,
});

const others = () => sampleProfiles.filter((p) => p.gender !== myProfile.gender);
const all = () => sampleProfiles;

const demoChat = [
  { senderId: "them", content: "Hey! Saw you also like coding 😄", minutesAgo: 30 },
  { senderId: DEMO_USER_ID, content: "Haha yes! What are you building?", minutesAgo: 28 },
  { senderId: "them", content: "A tiny game. Coffee sometime? ☕", minutesAgo: 25 },
];

// Returns response data for a request, or undefined for "no data".
function route(method, url) {
  const path = url.replace(/^\/?/, "/").split("?")[0];

  if (method === "get") {
    if (path === "/admin/public/maintenance") return { maintenanceMode: false };
    if (path.startsWith("/users/")) return { id: DEMO_USER_ID, isVerified: true, isBanned: false, isAdmin: false };
    if (path === "/user-profiles/browse") return page(others().map((p) => toApiProfile(p)));
    if (path.startsWith("/user-profiles/")) return myProfile;
    if (path === "/actions/received") return page(all().slice(0, 3).map((p) => toApiProfile(p)));
    if (path === "/actions/sent") return page(all().slice(3, 5).map((p) => toApiProfile(p)));
    if (path === "/actions/superlikes/top")
      return page(all().slice(0, 2).map((p, i) => ({ ...toApiProfile(p), superlikeCount: 5 - i })));
    if (path === "/actions/matches") return page(others().slice(0, 3).map((p) => toApiProfile(p, photosAsUrl)));
    if (path === "/actions/matchReceived") return page(all().slice(1, 2).map((p) => toApiProfile(p)));
    if (path === "/actions/matchSent") return page([]);
    if (path === "/actions/randomMatches") return page([]);
    if (path === "/chat/history") {
      const now = Date.now();
      return page(
        demoChat.map((m) => ({
          content: m.content,
          senderId: m.senderId,
          timestamp: new Date(now - m.minutesAgo * 60000).toISOString(),
        }))
      );
    }
    return page([]);
  }

  // Writes: pretend they succeeded.
  if (path === "/actions/random-match") {
    const list = all();
    return toApiProfile(list[Math.floor(Math.random() * list.length)]);
  }
  if (path.startsWith("/actions/")) {
    // Every 3rd swipe is a "match" so the popup can be seen.
    route.swipes = (route.swipes || 0) + 1;
    return { message: route.swipes % 3 === 0 ? "It's a match!" : "Action saved" };
  }
  if (path === "/user-profiles") return myProfile;
  return { message: "ok (demo)" };
}

// Axios adapter that answers requests locally.
export const demoAdapter = async (config) => {
  await new Promise((r) => setTimeout(r, 250)); // feel like a network call
  return {
    data: route((config.method || "get").toLowerCase(), config.url || ""),
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: {},
  };
};

export const demoReply = () => {
  const replies = ["Haha nice 😄", "Tell me more!", "That sounds fun 💕", "This is a demo chat 😉"];
  return replies[Math.floor(Math.random() * replies.length)];
};
