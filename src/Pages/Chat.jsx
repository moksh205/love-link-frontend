import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance, { getUser } from "../utils/axios";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { FiArrowLeft } from "react-icons/fi";
import Loading from "../components/Loading";

const EMOJIS = ["😊", "😂", "❤️", "😎", "🥰", "😢", "👍", "🔥", "🙌", "😍"];

// ---- helpers -------------------------------------------------------------

// Easing + smooth scroll that you can slow down via duration (ms)
const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);
const smoothScrollTo = (el, to, duration = 600) => {
  if (!el) return;
  const start = el.scrollTop;
  const change = to - start;
  const startTime = performance.now();

  const animate = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    el.scrollTop = start + change * easeInOutQuad(progress);
    if (progress < 1) requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
};

// keep messages always chronologically sorted
const sortByTime = (arr) =>
  [...arr].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

// Determine if user is near bottom (so we can auto-scroll only then)
const isNearBottom = (el, threshold = 120) =>
  el ? el.scrollHeight - el.scrollTop - el.clientHeight < threshold : false;

// -------------------------------------------------------------------------

export default function Chat({ myUserId }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const userId = params.get("user");
  myUserId = getUser();

  const [matches, setMatches] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showMatchList, setShowMatchList] = useState(!userId);
  const [previewProfile, setPreviewProfile] = useState(null);
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const chatRef = useRef(null);
  const stompClientRef = useRef(null);

  // fetch matches
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await axiosInstance.get("actions/matches?page=0&size=20");
        const data = res.data.content;
        const transformed = data.map((p) => ({
          id: p.id,
          name: p.name,
          age: p.age,
          bio: p.about || "",
          images: (p.photos || []).map((photo) => {
            if (photo.base64?.startsWith("data:image")) return photo.base64;
            if (photo.base64) return `data:image/jpeg;base64,${photo.base64}`;
            return photo.url;
          }),
        }));
        setMatches(transformed);
      } catch {}
    };
    fetchMatches();
  }, []);

  useEffect(() => {
    setShowMatchList(!userId);
    setReady(true);
  }, [userId]);

  // WebSocket
  useEffect(() => {
    if (!myUserId) return;

    const socket = new SockJS("https://love-link-1755966442032.azurewebsites.net/chat");
    const stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        stompClient.subscribe(`/topic/${myUserId}`, (msg) => {
          const msgBody = JSON.parse(msg.body);
          const incoming = {
            text: msgBody.content,
            sender: "them", // this topic is for messages to me
            timestamp: msgBody.timestamp || new Date().toISOString(),
          };

          setMessages((prev) => sortByTime([...prev, incoming]));

          // only scroll if user is near bottom
          if (isNearBottom(chatRef.current)) {
            smoothScrollTo(chatRef.current, chatRef.current.scrollHeight, 650);
          }
        });
      },
    });

    stompClient.activate();
    stompClientRef.current = stompClient;
    return () => stompClient.deactivate();
  }, [myUserId]);

  // fetch chat history (paged, older first)
  const fetchHistory = async (reset = false) => {
    if (!userId || loading || (!hasMore && !reset)) return;

    setLoading(true);
    try {
      const res = await axiosInstance.get("/chat/history", {
        params: {
          user1: String(myUserId),
          user2: String(userId),
          page: reset ? 0 : page,
          size: 20,
        },
      });

      const pageMsgs = res.data.content.map((m) => ({
        text: m.content,
        timestamp: m.timestamp,
        sender: m.senderId === String(myUserId) ? "me" : "them",
      }));

      const olderSorted = sortByTime(pageMsgs);

      setMessages((prev) =>
        reset ? olderSorted : sortByTime([...olderSorted, ...prev])
      );

      setHasMore(!res.data.last);
      setPage((p) => (reset ? 1 : p + 1));
    } catch {
    } finally {
      setLoading(false);
    }
  };

  // reset on user change
  useEffect(() => {
    setMessages([]);
    setPage(0);
    setHasMore(true);
    fetchHistory(true);
  }, [userId, myUserId]);

  // infinite scroll (load older on top) + preserve position
  useEffect(() => {
    const chatEl = chatRef.current;
    if (!chatEl) return;

    const handleScroll = () => {
      if (chatEl.scrollTop < 60 && hasMore && !loading) {
        const prevScrollHeight = chatEl.scrollHeight;

        fetchHistory().then(() => {
          const newScrollHeight = chatRef.current.scrollHeight;
          // maintain position (no jump)
          chatRef.current.scrollTop = newScrollHeight - prevScrollHeight + chatEl.scrollTop;
        });
      }
    };

    chatEl.addEventListener("scroll", handleScroll);
    return () => chatEl.removeEventListener("scroll", handleScroll);
  }, [hasMore, loading]);

  // when you send a message, scroll slowly to bottom
  const handleSend = () => {
    if (!input.trim() || !userId) return;
    const content = input.trim();
    const now = new Date().toISOString();

    const myMsg = { text: content, sender: "me", timestamp: now };
    setMessages((prev) => sortByTime([...prev, myMsg]));
    setInput("");

    // slow scroll to bottom after adding my own message
    smoothScrollTo(chatRef.current, chatRef.current.scrollHeight, 650);

    const msgObj = {
      senderId: String(myUserId),
      receiverId: String(userId),
      content,
    };

    stompClientRef.current?.publish({
      destination: "/app/send",
      body: JSON.stringify(msgObj),
    });
  };

  const addEmoji = (emoji) => {
    setInput((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  if (!ready) return null;

  if (showMatchList) {
    return (
      <div className="relative min-h-screen px-4 pt-20 pb-32 bg-transparent backdrop-blur-md text-white overflow-hidden">
        <div className="absolute w-72 h-72 bg-pink-300 opacity-20 rounded-full blur-3xl top-0 left-0 animate-pulse" />
        <div className="absolute w-72 h-72 bg-purple-300 opacity-20 rounded-full blur-3xl bottom-0 right-0 animate-pulse" />
        <h1 className="text-3xl font-bold text-center mb-6 z-10 relative">💬 Chats</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto z-10 relative">
          {matches.length === 0 && (
            <p className="text-center text-white/70 mt-10">No matches yet 💔 Keep swiping!</p>
          )}
          {matches.map((user) => (
            <div
              key={user.id}
              onClick={() => navigate(`/chat?user=${user.id}`)}
              className="cursor-pointer bg-white/10 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-4 border border-white/20 hover:bg-white/20"
            >
              <img
                src={user.images?.[0]}
                alt=""
                className="w-16 h-16 rounded-full object-cover border-2 border-white/30"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewProfile(user);
                }}
              />
              <div>
                <h2 className="text-lg font-bold text-white">
                  {user.name}, {user.age}
                </h2>
                <p className="text-xs text-white/70">Tap to chat 💬</p>
              </div>
            </div>
          ))}
        </div>
        {previewProfile && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
            <div className="bg-white rounded-xl p-6 max-w-md w-full relative">
              <button
                onClick={() => setPreviewProfile(null)}
                className="absolute top-2 right-2 text-black"
              >
                ✖
              </button>
              <img
                src={previewProfile.images?.[0]}
                alt=""
                className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-pink-400 object-cover"
              />
              <h2 className="text-xl font-bold text-center text-pink-600">
                {previewProfile.name}, {previewProfile.age}
              </h2>
              <p className="text-center text-gray-600">{previewProfile.bio}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  const matchedUser = matches.find((u) => u.id === userId);

  return (
    <div className="fixed inset-0 flex flex-col px-4 pt-5 pb-[90px] bg-transparent text-gray-800">
      <div className="flex items-center gap-4 mb-4 bg-white/20 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/30">
        <button
          onClick={() => {
            setShowMatchList(true);
            navigate("/chat");
          }}
          className="p-1 rounded-full"
        >
          <FiArrowLeft className="w-6 h-6 text-pink-600" />
        </button>
        <img
          src={matchedUser?.images?.[0]}
          alt=""
          className="w-12 h-12 rounded-full object-cover border-2 border-pink-400"
          onClick={() => setPreviewProfile(matchedUser)}
        />
        <div>
          <h2 className="font-bold text-lg text-pink-600">
            {matchedUser?.name}, {matchedUser?.age}
          </h2>
          <p className="text-sm text-white/80">{matchedUser?.bio}</p>
        </div>
      </div>

      {/* Chat list */}
      <div
        ref={chatRef}
        className="flex-1 overflow-y-auto bg-white/10 backdrop-blur-lg rounded-2xl p-4 mb-2 scroll-smooth"
        style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}
      >
        {loading && (
          <div className="text-center text-white/50 text-sm mb-3">
            <Loading />
          </div>
        )}

        {messages.length === 0 && !isTyping && (
          <p className="text-center text-white/60">Start chatting now!</p>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.sender === "me" ? "justify-end" : "justify-start"
            } mb-2`}
          >
            <div className="max-w-[70%]">
              <div
                className={`px-4 py-2 rounded-xl text-sm ${
                  msg.sender === "me"
                    ? "bg-pink-500 text-white"
                    : "bg-white/90 text-gray-800"
                }`}
              >
                {msg.text}
              </div>
              <div className="text-[10px] text-white/60 mt-1 ml-1">
                {new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start mb-2">
            <div className="px-4 py-2 rounded-xl text-sm bg-white/80 text-gray-600 animate-pulse">
              typing...
            </div>
          </div>
        )}
      </div>

      {/* Emoji row */}
      {showEmojiPicker && (
        <div className="grid grid-cols-5 gap-2 bg-white/90 p-2 rounded-xl mb-3">
          {EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => addEmoji(e)}
              className="text-2xl hover:scale-125"
            >
              {e}
            </button>
          ))}
        </div>
      )}

      {/* Input row (fixed button size + alignment) */}
      <div className="flex items-center gap-2 mt-2 w-full">
        <button
          onClick={() => setShowEmojiPicker((p) => !p)}
          className="text-xl px-3 py-2 bg-white/70 rounded-full w-10 h-10 flex items-center justify-center"
        >
          😊
        </button>

        <input
          type="text"
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 rounded-full bg-white/80 text-sm sm:text-base focus:outline-none"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />

        <button
          onClick={handleSend}
          className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-full flex items-center justify-center min-w-[70px]"
        >
          Send
        </button>
      </div>

      {/* Preview modal */}
      {previewProfile && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 max-w-md w-full relative">
            <button
              onClick={() => setPreviewProfile(null)}
              className="absolute top-2 right-2 text-black"
            >
              ✖
            </button>
            <img
              src={previewProfile.images?.[0]}
              alt=""
              className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-pink-400 object-cover"
            />
            <h2 className="text-xl font-bold text-center text-pink-600">
              {previewProfile.name}, {previewProfile.age}
            </h2>
            <p className="text-center text-gray-600">{previewProfile.bio}</p>
          </div>
        </div>
      )}
    </div>
  );
}
