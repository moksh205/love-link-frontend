// Likes — clean glass list
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Send, Star, X } from "lucide-react";
import axiosInstance from "../utils/axios";
import ProfileModal from "../components/ProfileModal";
import MatchPopup from "../components/MatchPopup";
import Loading from "../components/Loading";
import { Chip, EmptyState, GlassRow, ListGroup, RoundAction, Tabs, ago, photoSrc } from "../components/ui";
import { useHiddenUsers, visibleOnly } from "../utils/safety";

const tabs = [
  { key: "received", label: "Likes you", endpoint: "/actions/received" },
  { key: "sent", label: "You liked", endpoint: "/actions/sent" },
  { key: "super", label: "Super", endpoint: "/actions/superlikes/top" },
];

const EMPTY = {
  received: { icon: Heart, title: "No likes yet", text: "Add a great photo and a fun bio to get noticed ✨" },
  sent: { icon: Send, title: "You haven't liked anyone", text: "Head to Discover and shoot your shot 🏹" },
  super: { icon: Star, title: "No super likes yet", text: "Swipe up on someone to super like them ⭐" },
};

// "CSE · 2h"
const subLine = (p) => [p.branch, p.likedAt && ago(p.likedAt)].filter(Boolean).join(" · ");

export default function Likes() {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [data, setData] = useState({
    received: { items: [], page: 0, totalPages: 1 },
    sent: { items: [], page: 0, totalPages: 1 },
    super: { items: [], page: 0, totalPages: 1 },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [matchUser, setMatchUser] = useState(null);

  const currentTab = tabs[activeTab];
  useHiddenUsers(); // re-render when someone is blocked

  const fetchPage = async (tabKey, page = 0, append = false) => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = tabs.find((tab) => tab.key === tabKey)?.endpoint;
      const res = await axiosInstance.get(endpoint, { params: { page, size: tabKey === "super" ? 5 : 10 } });
      const { content, totalPages, number } = res.data;
      setData((prev) => ({
        ...prev,
        [tabKey]: { items: append ? [...prev[tabKey].items, ...content] : content, page: number, totalPages },
      }));
    } catch {
      setError("Couldn't load likes. Pull down to try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    tabs.forEach(({ key }) => fetchPage(key, 0, false));
  }, []);

  useEffect(() => {
    fetchPage(currentTab.key, 0, false);
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = () => {
    const tabData = data[currentTab.key];
    if (tabData.page + 1 < tabData.totalPages && !loading) fetchPage(currentTab.key, tabData.page + 1, true);
  };

  const removeFrom = (key, id) =>
    setData((prev) => ({ ...prev, [key]: { ...prev[key], items: prev[key].items.filter((p) => p.id !== id) } }));

  // Like back / pass (same API as swiping)
  const respond = async (profile, actionType) => {
    removeFrom(currentTab.key, profile.id);
    try {
      await axiosInstance.post(`/actions/${profile.id}`, null, { params: { actionType } });
      // They already liked you, so liking back is a match
      if (actionType === "LIKE") setMatchUser({ ...profile, images: (profile.photos || []).map(photoSrc).filter(Boolean) });
    } catch {
      // handled by axios interceptor
    }
  };

  const open = (p) => setSelectedProfile({ ...p, images: (p.photos || []).map(photoSrc).filter(Boolean) });

  const items = visibleOnly(data[currentTab.key].items);
  const empty = EMPTY[currentTab.key];

  const rightFor = (p) => {
    if (currentTab.key === "sent") return <Chip>Waiting 👀</Chip>;
    return (
      <>
        {currentTab.key === "super" ? (
          <Chip tone="sky">⭐ {p.superlikeCount ?? 1}</Chip>
        ) : (
          <RoundAction label={`Pass on ${p.name}`} onClick={() => respond(p, "NOPE")}>
            <X className="h-5 w-5" aria-hidden />
          </RoundAction>
        )}
        <RoundAction label={`Like ${p.name} back`} primary onClick={() => respond(p, "LIKE")}>
          <Heart className="h-5 w-5" fill="currentColor" aria-hidden />
        </RoundAction>
      </>
    );
  };

  return (
    <div className="space-y-4">
      <Tabs
        id="likes"
        tabs={tabs.map((t) => ({ label: t.label, count: visibleOnly(data[t.key].items).length }))}
        active={activeTab}
        onChange={setActiveTab}
      />

      {currentTab.key === "received" && items.length > 0 && (
        <p className="px-1 text-sm text-white/70">Like them back and it&apos;s an instant match 💘</p>
      )}

      {error && <p className="rounded-2xl bg-pink-500/15 px-4 py-3 text-sm text-pink-100">{error}</p>}

      {items.length === 0 && !loading ? (
        <EmptyState icon={empty.icon} title={empty.title} text={empty.text} />
      ) : (
        items.length > 0 && (
          <ListGroup>
            <AnimatePresence initial={false}>
              {items.map((p) => (
                <motion.div key={p.id} layout exit={{ opacity: 0, x: 80, transition: { duration: 0.2 } }}>
                  <GlassRow
                    src={photoSrc(p.photos?.[0])}
                    name={p.name}
                    age={p.age}
                    sub={subLine(p) || (currentTab.key === "sent" ? "You liked them" : "Liked you")}
                    onClick={() => open(p)}
                    right={rightFor(p)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </ListGroup>
        )
      )}

      {loading && items.length === 0 && <Loading label="Loading likes" />}

      {currentTab.key !== "super" && !loading && data[currentTab.key].page + 1 < data[currentTab.key].totalPages && (
        <button
          className="focus-ring w-full rounded-2xl border border-line bg-surface py-3 text-sm font-semibold backdrop-blur-xl cursor-pointer"
          onClick={loadMore}
        >
          Load more
        </button>
      )}

      {selectedProfile && <ProfileModal profile={selectedProfile} onClose={() => setSelectedProfile(null)} />}
      <MatchPopup visible={!!matchUser} user={matchUser} onClose={() => setMatchUser(null)} />
    </div>
  );
}
