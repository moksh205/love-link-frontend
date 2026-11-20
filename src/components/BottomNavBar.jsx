import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { useChat } from "./ChatProvider";
import { Flame, Shuffle, Heart, HeartHandshake, MessageCircle, UserRound, ShieldCheck } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/browse", icon: Flame, label: "Discover" },
  { to: "/random", icon: Shuffle, label: "Random" },
  { to: "/likes", icon: Heart, label: "Likes" },
  { to: "/matches", icon: HeartHandshake, label: "Matches" },
  { to: "/chat", icon: MessageCircle, label: "Chat" },
];

export const PROFILE_ITEM = { to: "/profile", icon: UserRound, label: "Profile" };
export const ADMIN_ITEM = { to: "/admin/users", icon: ShieldCheck, label: "Admin" };

// Mobile: floating bottom bar (5 tabs; profile lives in the header)
// Red unread-messages badge
function UnreadBadge({ count, className = "" }) {
  if (!count) return null;
  return (
    <span
      aria-label={`${count} unread messages`}
      className={`flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-[#1a0b26] ${className}`}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

export default function BottomNav() {
  const chat = useChat();
  const unread = chat?.totalUnread || 0;
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="mx-auto flex h-[68px] max-w-md items-center justify-around rounded-[28px] border border-line bg-surface/85 px-2 shadow-2xl shadow-black/50 backdrop-blur-xl">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className="focus-ring relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-pill"
                    className="absolute inset-x-1 inset-y-0 rounded-2xl bg-white/[0.07]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon
                  className={`relative h-[22px] w-[22px] transition-colors ${
                    isActive ? "text-pink-400" : "text-white/50"
                  }`}
                  strokeWidth={isActive ? 2.4 : 2}
                  fill={isActive && (label === "Likes" || label === "Discover") ? "currentColor" : "none"}
                  aria-hidden
                />
                {to === "/chat" && <UnreadBadge count={unread} className="absolute right-[22%] top-1" />}
                <span
                  className={`relative text-[11px] font-medium transition-colors ${
                    isActive ? "text-white" : "text-white/50"
                  }`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

// Desktop: left sidebar
export function Sidebar({ isAdmin, footer }) {
  const chat = useChat();
  const items = [...NAV_ITEMS, PROFILE_ITEM, ...(isAdmin ? [ADMIN_ITEM] : [])];
  return (
    <aside className="relative z-10 hidden w-64 shrink-0 flex-col border-r border-line bg-surface/60 px-4 py-6 backdrop-blur-xl lg:flex">
      <Brand className="px-3" />
      <nav aria-label="Main" className="mt-8 flex flex-col gap-1">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `focus-ring relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? "text-white" : "text-white/55 hover:bg-white/[0.04] hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="side-nav-pill"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-pink-500/25 to-violet-500/15 border border-pink-400/20"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon
                  className={`relative h-5 w-5 ${isActive ? "text-pink-400" : ""}`}
                  aria-hidden
                />
                <span className="relative">{label}</span>
                {to === "/chat" && <UnreadBadge count={chat?.totalUnread || 0} className="relative ml-auto" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto">{footer}</div>
    </aside>
  );
}

export function Brand({ className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-violet-500 shadow-lg shadow-pink-500/30">
        <Heart className="h-5 w-5 text-white" fill="currentColor" aria-hidden />
      </div>
      <span className="font-display text-2xl italic text-white">Love-Link</span>
    </div>
  );
}
