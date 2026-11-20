// Chat — clean glass style
import { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bell, MessageCircle, MoreVertical, Search, SendHorizontal } from "lucide-react";
import axiosInstance, { getUser } from "../utils/axios";
import { isDemo, demoReply, saveDemoMessage } from "../utils/demo";
import ProfileModal from "../components/ProfileModal";
import SafetySheet from "../components/SafetySheet";
import Loading from "../components/Loading";
import { useChat } from "../components/ChatProvider";
import { useHiddenUsers, visibleOnly } from "../utils/safety";
import { Avatar, EmptyState, GlassRow, ListGroup, PrimaryButton, SectionTitle, Tabs, ago, photoSrc } from "../components/ui";

// ---- helpers -------------------------------------------------------------

const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);

const smoothScrollTo = (el, to, duration = 650) => {
  if (!el) return;
  const start = el.scrollTop;
  const change = to - start;
  const startTime = performance.now();
  const animate = (now) => {
    const progress = Math.min(1, (now - startTime) / duration);
    el.scrollTop = start + change * easeInOutQuad(progress);
    if (progress < 1) requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
};

const sortByTime = (arr) => [...arr].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

const isNearBottom = (el, threshold = 120) =>
  el ? el.scrollHeight - el.scrollTop - el.clientHeight < threshold : false;

// "Today 3:45 PM", "Yesterday 9:10 AM", "Mon 12 Mar 8:00 PM"
const stampLabel = (ts) => {
  const d = new Date(ts);
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === new Date().toDateString()) return `Today ${time}`;
  if (d.toDateString() === new Date(Date.now() - 864e5).toDateString()) return `Yesterday ${time}`;
  return `${d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })} ${time}`;
};

// Double-tap ❤️ reactions are kept on this device only
const reactionsKey = (me, them) => `reactions:${me}:${them}`;
const msgKey = (m) => `${m.timestamp}|${m.text}`;
const loadReactions = (me, them) => {
  try {
    return JSON.parse(localStorage.getItem(reactionsKey(me, them))) || {};
  } catch {
    return {};
  }
};

const OPENERS = ["Hey 👋", "Love your bio 😄", "Coffee or chai? ☕", "Top 3 songs right now? 🎧"]

// ---- page ----------------------------------------------------------------

export default function Chat() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const userId = params.get("user");
  const myUserId = getUser();

  const [matches, setMatches] = useState([]);
  const [matchesLoaded, setMatchesLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [listTab, setListTab] = useState(0); // 0 = all, 1 = unread
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [previewProfile, setPreviewProfile] = useState(null);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [reactions, setReactions] = useState({});
  const [notifyAsk, setNotifyAsk] = useState(
    () => "Notification" in window && Notification.permission === "default" && !localStorage.getItem("notifyAsked")
  );
  const chat = useChat();
  const hidden = useHiddenUsers();

  const chatRef = useRef(null);
  const lastTap = useRef({ key: null, time: 0 });

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await axiosInstance.get("actions/matches?page=0&size=50");
        setMatches(
          res.data.content.map((p) => ({
            id: p.id,
            name: p.name,
            age: p.age,
            bio: p.about || "",
            branch: p.branch,
            interests: p.interests,
            images: (p.photos || []).map(photoSrc).filter(Boolean),
            lastMessage: p.lastMessage || null,
          }))
        );
        chat?.rememberNames(res.data.content);
      } catch {
        // handled by axios interceptor
      } finally {
        setMatchesLoaded(true);
      }
    };
    fetchMatches();
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mark the open chat as read
  useEffect(() => {
    chat?.setActiveThread(userId);
    return () => chat?.setActiveThread(null);
  }, [userId, chat?.setActiveThread]); // eslint-disable-line react-hooks/exhaustive-deps

  // New messages for the open chat (shared connection)
  useEffect(() => {
    if (!chat) return;
    return chat.subscribe((msg) => {
      if (String(msg.senderId) !== String(userId)) return; // other chats show as unread instead
      setMessages((prev) =>
        sortByTime([...prev, { text: msg.content, sender: "them", timestamp: msg.timestamp || new Date().toISOString() }])
      );
      if (isNearBottom(chatRef.current)) smoothScrollTo(chatRef.current, chatRef.current.scrollHeight, 700);
    });
  }, [chat, userId]);

  const fetchFullHistory = async () => {
    if (!userId) return;
    let allMsgs = [];
    let page = 0;
    let last = false;
    while (!last) {
      try {
        const res = await axiosInstance.get("/chat/history", {
          params: { user1: String(myUserId), user2: String(userId), page, size: 20 },
        });
        allMsgs = [
          ...allMsgs,
          ...res.data.content.map((m) => ({
            text: m.content,
            timestamp: m.timestamp,
            sender: m.senderId === String(myUserId) ? "me" : "them",
          })),
        ];
        last = res.data.last;
        page++;
      } catch {
        break;
      }
    }
    setMessages(sortByTime(allMsgs));
    setTimeout(() => {
      if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }, 50);
  };

  useEffect(() => {
    setMessages([]);
    setReactions(userId ? loadReactions(myUserId, userId) : {});
    fetchFullHistory();
  }, [userId, myUserId]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollDown = () =>
    setTimeout(() => smoothScrollTo(chatRef.current, chatRef.current?.scrollHeight || 0, 450), 30);

  const sendText = (text) => {
    const content = text.trim();
    if (!content || !userId) return;
    const now = new Date().toISOString();
    setMessages((prev) => sortByTime([...prev, { text: content, sender: "me", timestamp: now }]));
    setInput("");
    scrollDown();

    // Demo mode: no server, so save locally and send a fake reply
    if (isDemo()) {
      saveDemoMessage(userId, { content, senderId: String(myUserId), timestamp: now });
      setIsTyping(true);
      scrollDown();
      setTimeout(() => {
        const reply = { content: demoReply(), senderId: String(userId), timestamp: new Date().toISOString() };
        saveDemoMessage(userId, reply);
        setIsTyping(false);
        setMessages((prev) => sortByTime([...prev, { text: reply.content, sender: "them", timestamp: reply.timestamp }]));
        scrollDown();
      }, 1400);
      return;
    }
    chat?.publish({ senderId: String(myUserId), receiverId: String(userId), content });
  };

  // Double-tap a message to ❤️ it
  const tapMessage = (m) => {
    const key = msgKey(m);
    const now = Date.now();
    if (lastTap.current.key === key && now - lastTap.current.time < 320) {
      setReactions((prev) => {
        const next = { ...prev };
        if (next[key]) delete next[key];
        else next[key] = "❤️";
        try {
          localStorage.setItem(reactionsKey(myUserId, userId), JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      lastTap.current = { key: null, time: 0 };
      if (navigator.vibrate) navigator.vibrate(15);
    } else {
      lastTap.current = { key, time: now };
    }
  };

  const people = useMemo(
    () =>
      visibleOnly(matches)
        .map((m) => ({ ...m, unread: chat?.unread?.[String(m.id)] || 0 }))
        .filter((m) => m.name?.toLowerCase().includes(query.trim().toLowerCase())),
    [matches, query, chat?.unread, hidden] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ======================= inbox =======================
  if (!userId) {
    if (!matchesLoaded) return <Loading label="Loading chats" />;
    if (visibleOnly(matches).length === 0) {
      return (
        <EmptyState
          icon={MessageCircle}
          title="No convos yet"
          text="Match with someone and slide into their DMs. 😏"
          action={<PrimaryButton onClick={() => navigate("/browse")}>Find matches</PrimaryButton>}
        />
      );
    }

    const unreadCount = people.filter((m) => m.unread).length;
    const shown = listTab === 1 ? people.filter((m) => m.unread) : people;

    return (
      <div className="space-y-4">
        {/* Ask once to turn on phone notifications */}
        {notifyAsk && (
          <div className="flex items-center gap-3 rounded-3xl border border-line bg-surface p-3.5 backdrop-blur-xl">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-violet-500">
              <Bell className="h-4 w-4" aria-hidden />
            </span>
            <p className="min-w-0 flex-1 text-[13px] text-white/90">Get notified when someone messages you</p>
            <button
              onClick={async () => {
                localStorage.setItem("notifyAsked", "1");
                setNotifyAsk(false);
                try {
                  await Notification.requestPermission();
                } catch {
                  // not supported
                }
              }}
              className="focus-ring min-h-9 shrink-0 rounded-lg bg-white px-3 text-[13px] font-bold text-[#2a0f3d] cursor-pointer"
            >
              Turn on
            </button>
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-white/55" aria-hidden />
          <label htmlFor="chat-search" className="sr-only">Search</label>
          <input
            id="chat-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="w-full rounded-2xl border border-line bg-surface py-3 pl-10 pr-4 text-base text-white placeholder:text-white/50 outline-none backdrop-blur-xl focus:border-pink-300/60"
          />
        </div>

        {/* New matches strip */}
        {!query && (
          <section>
            <SectionTitle>New matches</SectionTitle>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
              {visibleOnly(matches).map((m, i) => (
                <button
                  key={m.id}
                  onClick={() => navigate(`/chat?user=${m.id}`)}
                  className="focus-ring flex w-[72px] shrink-0 flex-col items-center gap-1.5 rounded-2xl border border-line bg-surface py-2.5 backdrop-blur-xl cursor-pointer"
                >
                  <Avatar src={m.images?.[0]} name={m.name} size="h-12 w-12" online={i < 2} />
                  <span className="w-full truncate px-1 text-center text-xs text-white/85">{m.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}

                <Tabs
          id="inbox"
          tabs={[{ label: "Messages" }, { label: "Unread", count: unreadCount }]}
          active={listTab}
          onChange={setListTab}
        />

        {shown.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/60">
            {listTab === 1 ? "You're all caught up 🎉" : `No one called “${query}”`}
          </p>
        ) : (
          <ListGroup>
            {shown.map((m, i) => {
              const lm = m.lastMessage;
              const preview = m.unread
                ? m.unread > 1
                  ? `${m.unread} new messages`
                  : lm?.content || "New message"
                : lm
                ? `${lm.mine ? "You: " : ""}${lm.content}`
                : "New match — say hi 👋";
              return (
                <GlassRow
                  key={m.id}
                  src={m.images?.[0]}
                  name={m.name}
                  sub={preview}
                  online={i < 2}
                  highlight={m.unread > 0}
                  label={`Open chat with ${m.name}`}
                  onClick={() => navigate(`/chat?user=${m.id}`)}
                  right={
                    <span className="flex flex-col items-end gap-1">
                      {lm?.timestamp && (
                        <span className={`text-xs ${m.unread ? "font-semibold text-pink-200" : "text-white/45"}`}>{ago(lm.timestamp)}</span>
                      )}
                      {m.unread > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 px-1.5 text-[11px] font-bold">
                          {m.unread}
                        </span>
                      )}
                    </span>
                  }
                />
              );
            })}
          </ListGroup>
        )}
      </div>
    );
  }

  // ======================= open chat (full screen) =======================
  const them = matches.find((u) => String(u.id) === String(userId));

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 38 }}
      className="fixed inset-0 z-50 flex flex-col bg-[#12061c]/85 font-app text-white backdrop-blur-2xl"
    >
      {/* Header */}
      <header className="flex items-center gap-1 border-b border-white/10 px-1.5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <button
          onClick={() => navigate("/chat")}
          aria-label="Back to chats"
          className="focus-ring flex h-11 w-11 items-center justify-center rounded-full active:bg-white/10 cursor-pointer"
        >
          <ArrowLeft className="h-6 w-6" aria-hidden />
        </button>
        <button
          onClick={() => them && setPreviewProfile(them)}
          className="focus-ring flex min-w-0 flex-1 items-center gap-2.5 rounded-xl py-1 text-left cursor-pointer"
        >
          <Avatar src={them?.images?.[0]} name={them?.name} size="h-9 w-9" online />
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-bold">{them?.name || "Chat"}</span>
            <span className="block text-xs text-white/55">{isTyping ? "typing…" : "Active now"}</span>
          </span>
        </button>
        <button
          onClick={() => setSafetyOpen(true)}
          aria-label="More options"
          className="focus-ring flex h-11 w-11 items-center justify-center rounded-full active:bg-white/10 cursor-pointer"
        >
          <MoreVertical className="h-5 w-5" aria-hidden />
        </button>
      </header>

      {/* Messages */}
      <div
        ref={chatRef}
        className="flex-1 overflow-y-auto px-3 pb-3"
        style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}
      >
        {/* Who you're talking to */}
        <div className="mx-auto mt-4 mb-5 flex max-w-sm items-center gap-3 rounded-3xl border border-line bg-surface p-3 backdrop-blur-xl">
          <Avatar src={them?.images?.[0]} name={them?.name} size="h-12 w-12" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">
              You matched with {them?.name || "them"} 💞
            </p>
            <p className="truncate text-xs text-white/55">{[them?.age, them?.branch].filter(Boolean).join(" · ") || "Say something nice"}</p>
          </div>
          <button
            onClick={() => them && setPreviewProfile(them)}
            className="focus-ring min-h-9 shrink-0 rounded-full bg-white/10 px-3 text-xs font-semibold cursor-pointer"
          >
            Profile
          </button>
        </div>

        {messages.length === 0 && !isTyping && (
          <div className="flex flex-wrap justify-center gap-2 pb-4">
            {OPENERS.map((t) => (
              <button
                key={t}
                onClick={() => sendText(t)}
                className="focus-ring rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm cursor-pointer"
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => {
          const mine = msg.sender === "me";
          const prev = messages[i - 1];
          const next = messages[i + 1];
          const gap = !prev || new Date(msg.timestamp) - new Date(prev.timestamp) > 30 * 60000;
          const lastOfGroup = !next || next.sender !== msg.sender || new Date(next.timestamp) - new Date(msg.timestamp) > 30 * 60000;
          const firstOfGroup = gap || prev.sender !== msg.sender;
          const reaction = reactions[msgKey(msg)];
          const corner = mine
            ? `${firstOfGroup ? "" : "rounded-tr-md"} ${lastOfGroup ? "" : "rounded-br-md"}`
            : `${firstOfGroup ? "" : "rounded-tl-md"} ${lastOfGroup ? "" : "rounded-bl-md"}`;

          return (
            <div key={`${msg.timestamp}-${i}`}>
              {gap && <p className="my-4 text-center text-[11px] font-semibold text-white/45">{stampLabel(msg.timestamp)}</p>}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"} ${lastOfGroup ? (reaction ? "mb-5" : "mb-2") : reaction ? "mb-4" : "mb-0.5"}`}
              >
                {!mine && (
                  <span className="w-7 shrink-0">{lastOfGroup && <Avatar src={them?.images?.[0]} name="" size="h-7 w-7" />}</span>
                )}
                <button
                  type="button"
                  onClick={() => tapMessage(msg)}
                  aria-label={`${msg.text}${reaction ? ", liked" : ""}. Double tap to like`}
                  className={`relative max-w-[75%] select-none rounded-[22px] px-3.5 py-2 text-left text-[15px] leading-snug ${corner} ${
                    mine ? "bg-gradient-to-br from-pink-500 to-violet-500 text-white" : "border border-white/10 bg-white/[0.12] text-white backdrop-blur-md"
                  }`}
                >
                  {msg.text}
                  <AnimatePresence>
                    {reaction && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: [0, 1.4, 1] }}
                        exit={{ scale: 0 }}
                        className={`absolute -bottom-3.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#1a0b26] bg-[#2b1540] px-1 text-[12px] ${
                          mine ? "right-2" : "left-2"
                        }`}
                      >
                        {reaction}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </motion.div>
            </div>
          );
        })}

        {isTyping && (
          <div className="mt-1 flex items-end gap-2">
            <Avatar src={them?.images?.[0]} name="" size="h-7 w-7" />
            <div className="flex gap-1 rounded-[22px] bg-white/15 px-4 py-3.5" aria-label="Typing">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-white/70" style={{ animationDelay: `${d * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        {messages.length > 0 && <p className="mt-2 text-center text-[11px] text-white/35">Double tap a message to ❤️ it</p>}
      </div>

      {/* Input bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendText(input);
        }}
        className="px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-4 pr-1.5 backdrop-blur-xl focus-within:border-pink-300/60">
          <label htmlFor="chat-input" className="sr-only">Message</label>
          <input
            id="chat-input"
            type="text"
            autoComplete="off"
            enterKeyHint="send"
            placeholder="Message…"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-white placeholder:text-white/50 outline-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <motion.button
            type="submit"
            aria-label="Send"
            disabled={!input.trim()}
            whileTap={{ scale: 0.9 }}
            className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 transition disabled:opacity-40 cursor-pointer"
          >
            <SendHorizontal className="h-5 w-5" aria-hidden />
          </motion.button>
        </div>
      </form>

      {previewProfile && <ProfileModal profile={previewProfile} canUnmatch onClose={() => setPreviewProfile(null)} />}
      <SafetySheet
        user={them || { id: userId }}
        open={safetyOpen}
        canUnmatch
        onClose={() => setSafetyOpen(false)}
        onDone={() => navigate("/chat")}
      />
    </motion.div>
  );
}
