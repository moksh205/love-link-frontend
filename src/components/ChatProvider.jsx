// One chat connection for the whole app (inside the logged-in Layout):
//  • receives messages on any page
//  • keeps unread counts (red badge on the Chat tab)
//  • shows a pop-up, and a phone notification when the app is in the background
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { toast } from "react-toastify";
import axiosInstance, { getUser } from "../utils/axios";
import { demoIncoming, demoUnreadSeed, isDemo } from "../utils/demo";
import { isHidden } from "../utils/safety";

const SOCKET_URL = "https://love-link-1755966442032.azurewebsites.net/chat";
// Saved per account: unreadCounts:<userId>
const unreadKey = () => `unreadCounts:${localStorage.getItem("user") || "anon"}`;

const ChatContext = createContext(null);
export const useChat = () => useContext(ChatContext);

const loadUnread = () => {
  try {
    return JSON.parse(localStorage.getItem(unreadKey())) || {};
  } catch {
    return {};
  }
};
const saveUnread = (u) => {
  try {
    localStorage.setItem(unreadKey(), JSON.stringify(u));
  } catch {
    // ignore
  }
};

export function ChatProvider({ children }) {
  const navigate = useNavigate();
  const myId = getUser();
  const [unread, setUnread] = useState(loadUnread);
  const clientRef = useRef(null);
  const listeners = useRef(new Set());
  const activeThread = useRef(null); // id of the chat that's open right now
  const names = useRef({}); // id -> name, for nicer alerts

  const markRead = useCallback((id) => {
    setUnread((prev) => {
      if (!prev[String(id)]) return prev;
      const next = { ...prev };
      delete next[String(id)];
      saveUnread(next);
      return next;
    });
  }, []);

  const setActiveThread = useCallback(
    (id) => {
      activeThread.current = id ? String(id) : null;
      if (id) markRead(id);
    },
    [markRead]
  );

  const rememberNames = useCallback((people) => {
    people.forEach((p) => (names.current[String(p.id)] = p.name));
  }, []);

  // Called for every incoming message: { senderId, content, timestamp }
  const handleIncoming = useRef(null);
  handleIncoming.current = (msg) => {
    const from = msg.senderId != null ? String(msg.senderId) : activeThread.current;
    if (from && isHidden(from)) return; // blocked / unmatched
    listeners.current.forEach((fn) => fn({ ...msg, senderId: from }));
    if (!from || from === activeThread.current) return;

    setUnread((prev) => {
      const next = { ...prev, [from]: (prev[from] || 0) + 1 };
      saveUnread(next);
      return next;
    });

    const name = msg.name || names.current[from] || "Someone";
    toast(`💬 ${name}: ${msg.content}`, {
      toastId: `msg-${from}`,
      onClick: () => navigate(`/chat?user=${from}`),
    });
    if (document.hidden && "Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(`New message from ${name}`, { body: msg.content, icon: "/icons/icon-192x192.png" });
      } catch {
        // some phones only allow notifications from a service worker
      }
    }
  };

  // Real connection (skipped in demo)
  useEffect(() => {
    if (!myId || isDemo()) return;
    const client = new Client({
      webSocketFactory: () => new SockJS(SOCKET_URL),
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/${myId}`, (frame) => {
          try {
            handleIncoming.current(JSON.parse(frame.body));
          } catch {
            // ignore bad message
          }
        });
      },
    });
    client.activate();
    clientRef.current = client;
    return () => client.deactivate();
  }, [myId]);

  // Demo: start with some unread chats, then "receive" a message after a while
  useEffect(() => {
    if (!isDemo()) return;
    if (!sessionStorage.getItem("demoUnreadSeeded")) {
      sessionStorage.setItem("demoUnreadSeeded", "1");
      const seed = demoUnreadSeed();
      setUnread(seed);
      saveUnread(seed);
    }
    if (sessionStorage.getItem("demoPinged")) return;
    const t = setTimeout(() => {
      sessionStorage.setItem("demoPinged", "1");
      const msg = demoIncoming();
      if (msg) handleIncoming.current(msg);
    }, 25000);
    return () => clearTimeout(t);
  }, []);

  // Learn match names once, so alerts can say who it's from
  useEffect(() => {
    axiosInstance
      .get("actions/matches?page=0&size=50", { silent: true })
      .then((res) => rememberNames(res.data?.content || []))
      .catch(() => {});
  }, [rememberNames]);

  const value = useMemo(
    () => ({
      unread,
      totalUnread: Object.entries(unread).reduce((n, [id, c]) => (isHidden(id) ? n : n + c), 0),
      markRead,
      setActiveThread,
      rememberNames,
      subscribe: (fn) => {
        listeners.current.add(fn);
        return () => listeners.current.delete(fn);
      },
      publish: (body) => clientRef.current?.publish({ destination: "/app/send", body: JSON.stringify(body) }),
    }),
    [unread, markRead, setActiveThread, rememberNames]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
