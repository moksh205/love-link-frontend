// Random — clean glass style
import { useEffect, useState } from "react";
import Confetti from "react-confetti";
import { useWindowSize } from "@react-hook/window-size";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CalendarClock, Check, History, Inbox, Lock, MessageCircle, Send, Shuffle, X } from "lucide-react";
import axiosInstance, { fetchProfile, getUser } from "../utils/axios";

// ---- 1 random match per week (remembered per account on this device) ----
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const spinKey = () => `lastRandomSpin:${JSON.stringify(getUser())}`;
const loadLastSpin = () => {
  try {
    return Number(localStorage.getItem(spinKey())) || 0;
  } catch {
    return 0;
  }
};
// "6d 23h", "5h 12m", "8m"
const formatWait = (ms) => {
  const mins = Math.max(1, Math.ceil(ms / 60000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  return `${m}m`;
};
import ProfileModal from "../components/ProfileModal";
import ClickSpark from "../components/bits/ClickSpark";
import { Chip, EmptyState, GenderPrompt, GlassRow, ListGroup, PrimaryButton, RoundAction, Tabs, ago, photoSrc } from "../components/ui";
import { useHiddenUsers, visibleOnly } from "../utils/safety";

const EMOJI_REEL = ["💘", "🎲", "✨", "😍", "🔥", "🫶", "👀", "🌸"];

const transformProfile = (p, confirmed = true) => ({
  id: p.id,
  name: p.name,
  age: p.age,
  bio: p.about || p.bio || "",
  branch: p.branch,
  interests: p.interests,
  confirmed,
  at: p.likedAt || p.matchedAt || null,
  images: p.images?.length ? p.images : (p.photos || []).map(photoSrc).filter(Boolean),
});

// One shuffling bubble shown while we look for someone
function Reel({ item, big = false, spinning }) {
  const size = big ? "h-20 w-20" : "h-14 w-14";
  return (
    <div className={`relative overflow-hidden rounded-full border border-white/25 bg-white/10 ${size}`}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={item.key}
          initial={{ opacity: 0, scale: spinning ? 0.8 : 1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: spinning ? 0.1 : 0.25 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {item.src ? (
            <img src={item.src} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className={big ? "text-4xl" : "text-2xl"}>{item.emoji}</span>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// One request / sent / history row
function RequestRow({ user, tab, onOpen, onConfirm, onDelete, onChat }) {
  const when = user.at ? ago(user.at) : "";
  const sub = [
    tab === 0 ? "Wants to match with you 🎲" : tab === 1 ? "Waiting for a reply" : "Matched by chance ✨",
    when,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <motion.div layout exit={{ opacity: 0, x: 80, transition: { duration: 0.2 } }}>
      <GlassRow
        src={user.images?.[0]}
        name={user.name}
        age={user.age}
        sub={sub}
        highlight={tab === 0}
        onClick={onOpen}
        right={
          tab === 0 ? (
            <>
              <RoundAction label={`Decline ${user.name}`} onClick={onDelete}>
                <X className="h-5 w-5" aria-hidden />
              </RoundAction>
              <RoundAction label={`Accept ${user.name}`} primary onClick={onConfirm}>
                <Check className="h-5 w-5" aria-hidden />
              </RoundAction>
            </>
          ) : tab === 1 ? (
            <Chip>Pending</Chip>
          ) : (
            <RoundAction label={`Message ${user.name}`} onClick={onChat}>
              <MessageCircle className="h-5 w-5" aria-hidden />
            </RoundAction>
          )
        }
      />
    </motion.div>
  );
}

export default function Random() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [matchData, setMatchData] = useState({ received: [], sent: [], history: [] });
  const [message, setMessage] = useState("");
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [newRandomMatch, setNewRandomMatch] = useState(null);
  const [showGenderPopup, setShowGenderPopup] = useState(false);
  const [tick, setTick] = useState(0); // drives the spinning reels
  const [lastSpin, setLastSpin] = useState(loadLastSpin);
  const [now, setNow] = useState(() => Date.now());

  // Keep the "next match in…" countdown fresh
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  const markSpun = (ts) => {
    setLastSpin(ts);
    setNow(Date.now());
    try {
      localStorage.setItem(spinKey(), String(ts));
    } catch {
      // ignore
    }
  };
  const [width, height] = useWindowSize();
  useHiddenUsers(); // re-render when someone is blocked

  useEffect(() => {
    fetchProfile()
      .then((data) => setShowGenderPopup(!data?.gender || !data.gender.trim()))
      .catch(() => setShowGenderPopup(true));
  }, []);

  useEffect(() => {
    const fetchMatchData = async () => {
      try {
        const [receivedRes, sentRes, historyRes] = await Promise.all([
          axiosInstance.get("actions/matchReceived"),
          axiosInstance.get("actions/matchSent"),
          axiosInstance.get("actions/randomMatches"),
        ]);
        const updated = {
          received: receivedRes.data.content.map((p) => transformProfile(p)),
          sent: sentRes.data.content.map((p) => transformProfile(p)),
          history: historyRes.data.content.map((p) => transformProfile(p)),
        };
        setMatchData(updated);
        localStorage.setItem("matchData", JSON.stringify(updated));
      } catch {
        setMessage("Couldn't load your matches. Pull down to try again.");
      }
    };
    const local = localStorage.getItem("matchData");
    if (local) {
      try {
        setMatchData(JSON.parse(local));
      } catch {
        // ignore bad cache
      }
    }
    fetchMatchData();
  }, []);

  // Spin the reels while waiting
  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setTick((n) => n + 1), 90);
    return () => clearInterval(t);
  }, [loading]);

  const save = (updated) => {
    setMatchData(updated);
    localStorage.setItem("matchData", JSON.stringify(updated));
  };

  // Only 1 random match per week
  const canSpin = !lastSpin || now >= lastSpin + WEEK_MS;
  const nextSpinIn = lastSpin ? lastSpin + WEEK_MS - now : 0;

  const makeMatch = async () => {
    if (!canSpin || loading) return;
    setLoading(true);
    setMessage("");
    setNewRandomMatch(null);
    try {
      const res = await axiosInstance.post("/actions/random-match");
      const match = transformProfile(res.data, false);
      await new Promise((r) => setTimeout(r, 1300)); // let the reels spin a bit
      save({ ...matchData, sent: [...matchData.sent.filter((p) => p.id !== match.id), match] });
      setNewRandomMatch(match);
      markSpun(Date.now()); // this week's match is used
    } catch (err) {
      const status = err.response?.status;
      if (status === 429) {
        // Server says the weekly limit is already used
        markSpun(Date.now());
        setMessage("You've already used this week's random match.");
      } else if (status === 404) setMessage("No one left to match right now — try again later.");
      else if (status === 401) setMessage("You need to be logged in to find a match.");
      else setMessage("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const confirmMatch = async (id) => {
    try {
      await axiosInstance.post(`/actions/match/${id}/approve`);
      const profile = matchData.received.find((p) => p.id === id);
      save({
        ...matchData,
        received: matchData.received.filter((p) => p.id !== id),
        history: [...matchData.history, { ...profile, confirmed: true, at: new Date().toISOString() }],
      });
      setMessage(`It's a match with ${profile?.name || "them"}! 🎉 Go say hi.`);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3500);
    } catch {
      setMessage("Couldn't confirm. Try again.");
    }
  };

  const rejectMatch = async (id) => {
    try {
      await axiosInstance.post(`/actions/match/${id}/reject`);
      save({ ...matchData, received: matchData.received.filter((p) => p.id !== id) });
    } catch {
      setMessage("Couldn't delete the request. Try again.");
    }
  };

  if (showGenderPopup) return <GenderPrompt feature="using Random Match" />;

  const lists = [visibleOnly(matchData.received), visibleOnly(matchData.sent), visibleOnly(matchData.history)];
  const list = lists[activeTab];
  const emptyInfo = [
    { icon: Inbox, title: "No requests yet", text: "When someone gets you as their random match, it shows up here." },
    { icon: Send, title: "Nothing sent yet", text: "Use this week's random match above 🎲" },
    { icon: History, title: "No history yet", text: "Your accepted random matches will live here." },
  ][activeTab];

  // Reel content: real faces if we have them, else emojis
  const faces = [...matchData.history, ...matchData.received, ...matchData.sent].map((p) => p.images?.[0]).filter(Boolean);
  const pool = faces.length >= 3 ? faces.map((src) => ({ src })) : EMOJI_REEL.map((emoji) => ({ emoji }));
  const reel = (offset) => {
    const item = pool[(tick + offset) % pool.length];
    return { ...item, key: `${offset}-${loading ? tick : "idle"}` };
  };

  return (
    <div className="space-y-6">
      {showConfetti && <Confetti width={width} height={height} recycle={false} />}

      {/* Random match card */}
      <div className="rounded-[28px] border border-line bg-surface p-5 text-center backdrop-blur-xl">
        <div className="flex items-center justify-center gap-3">
          <Reel item={reel(0)} spinning={loading} />
          <Reel item={reel(1)} spinning={loading} big />
          <Reel item={reel(2)} spinning={loading} />
        </div>
        <h2 className="mt-4 text-xl font-bold">{canSpin ? "Feeling lucky? 🎲" : "See you next week 🎲"}</h2>
        <p className="mx-auto mt-1 max-w-[270px] text-[14px] text-white/65">
          {canSpin
            ? "We'll pick someone random from campus. If they say yes, it's a match."
            : "You've used this week's random match. Check your Sent tab to see if they replied."}
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/75">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden />
          {canSpin ? "1 random match per week" : `Next one in ${formatWait(nextSpinIn)}`}
        </p>
        <ClickSpark className="mt-4 block" sparkRadius={28} sparkCount={10} sparkColor="#f0abfc">
          <PrimaryButton className="w-full py-4 text-base" onClick={makeMatch} disabled={loading || !canSpin}>
            {canSpin ? <Shuffle className="h-5 w-5" aria-hidden /> : <Lock className="h-5 w-5" aria-hidden />}
            {loading ? "Finding someone…" : canSpin ? "Find my match this week" : `Unlocks in ${formatWait(nextSpinIn)}`}
          </PrimaryButton>
        </ClickSpark>
      </div>

      {message && (
        <motion.p
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-line bg-surface px-4 py-3 text-center text-sm text-white/90 backdrop-blur-xl"
        >
          {message}
        </motion.p>
      )}

      {/* Requests / Sent / History */}
      <div className="space-y-3">
        <Tabs
          id="random"
          tabs={[
            { label: "Requests", count: lists[0].length },
            { label: "Sent", count: lists[1].length },
            { label: "History", count: lists[2].length },
          ]}
          active={activeTab}
          onChange={setActiveTab}
        />
        {list.length === 0 ? (
          <EmptyState {...emptyInfo} />
        ) : (
          <ListGroup>
            <AnimatePresence initial={false}>
              {list.map((user) => (
                <RequestRow
                  key={user.id}
                  user={user}
                  tab={activeTab}
                  onOpen={() => setSelectedProfile(user)}
                  onConfirm={() => confirmMatch(user.id)}
                  onDelete={() => rejectMatch(user.id)}
                  onChat={() => navigate(`/chat?user=${user.id}`)}
                />
              ))}
            </AnimatePresence>
          </ListGroup>
        )}
      </div>

      {/* Result reveal */}
      <AnimatePresence>
        {newRandomMatch && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNewRandomMatch(null)}
          >
            <motion.div
              role="dialog"
              aria-label="Random match sent"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="w-full max-w-xs overflow-hidden rounded-[30px] bg-[#1f0d30]"
            >
              <div className="relative aspect-[4/5]">
                {newRandomMatch.images?.[0] && (
                  <img src={newRandomMatch.images[0]} alt={newRandomMatch.name} className="h-full w-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                  🎲 Request sent
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h2 className="text-3xl font-extrabold">
                    {newRandomMatch.name}
                    {newRandomMatch.age ? <span className="font-medium text-white/80">, {newRandomMatch.age}</span> : null}
                  </h2>
                  {newRandomMatch.bio && <p className="mt-1 line-clamp-2 text-sm text-white/80">{newRandomMatch.bio}</p>}
                  <p className="mt-2 text-xs text-white/70">Fingers crossed 🤞</p>
                </div>
              </div>
              <div className="flex gap-2 p-4">
                <button
                  onClick={() => {
                    setNewRandomMatch(null);
                    setActiveTab(1);
                  }}
                  className="focus-ring flex-1 rounded-full bg-white/10 py-3 text-sm font-semibold cursor-pointer"
                >
                  See sent
                </button>
                <PrimaryButton className="flex-1" onClick={() => setNewRandomMatch(null)}>
                  Nice!
                </PrimaryButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedProfile && (
        <ProfileModal
          profile={selectedProfile}
          canUnmatch={activeTab === 2}
          onMessage={activeTab === 2 ? () => navigate(`/chat?user=${selectedProfile.id}`) : undefined}
          onClose={() => setSelectedProfile(null)}
        />
      )}
    </div>
  );
}
