import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";
import BottomNav, { Sidebar, Brand } from "./components/BottomNavBar";
import { photoSrc } from "./components/ui";
import { clearAuth, fetchProfile, fetchUser } from "./utils/axios";
import { isDemo } from "./utils/demo";
import BlurText from "./components/bits/BlurText";
import ShinyText from "./components/bits/ShinyText";
import { ChatProvider } from "./components/ChatProvider";

const PAGE_INFO = {
  "/browse": { title: "Discover", subtitle: "Swipe right on someone new" },
  "/random": { title: "Random Match", subtitle: "Let fate pick for you" },
  "/likes": { title: "Likes", subtitle: "Who's into who" },
  "/matches": { title: "Matches", subtitle: "It's mutual — say hi" },
  "/chat": { title: "Chats", subtitle: "Your conversations" },
  "/profile": { title: "Profile", subtitle: "How others see you" },
};

export default function Layout() {
  const { pathname, search } = useLocation();
  const inThread = pathname === "/chat" && new URLSearchParams(search).has("user");
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const demo = isDemo();
  const page = PAGE_INFO[pathname] || { title: "Love-Link" };

  useEffect(() => {
    fetchProfile().then((p) => p && setMe(p)).catch(() => {});
    fetchUser().then((u) => u?.isAdmin && setIsAdmin(true)).catch(() => {});
  }, []);

  const avatar = photoSrc(me?.photos?.[0]);

  const exitDemo = () => {
    clearAuth();
    navigate("/auth");
  };

  const Avatar = ({ size = "h-10 w-10" }) =>
    avatar ? (
      <img src={avatar} alt="" className={`${size} rounded-full object-cover ring-2 ring-pink-400/60`} />
    ) : (
      <span className={`${size} flex items-center justify-center rounded-full bg-surface-2 ring-2 ring-white/10`}>
        <UserRound className="h-5 w-5 text-white/60" aria-hidden />
      </span>
    );

  return (
    <ChatProvider>
    <MotionConfig reducedMotion="user">
      <div className="fixed inset-0 z-0 flex font-app text-white antialiased">

        <Sidebar
          isAdmin={isAdmin}
          footer={
            <div className="space-y-3">
              {demo && <DemoBadge onExit={exitDemo} full />}
              <Link
                to="/profile"
                className="focus-ring flex items-center gap-3 rounded-2xl border border-line bg-white/[0.03] p-3 hover:bg-white/[0.06] transition-colors"
              >
                <Avatar />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{me?.name || "You"}</p>
                  <p className="text-xs text-white/50">View profile</p>
                </div>
              </Link>
            </div>
          }
        />

        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="flex h-[72px] shrink-0 items-center justify-between gap-3 px-4 lg:h-[88px] lg:px-10">
            <div className="min-w-0">
              <div className="lg:hidden">
                <Brand />
              </div>
              <div className="hidden lg:block">
                <BlurText key={page.title} as="h1" text={page.title} className="font-display text-3xl italic leading-tight" />
                {page.subtitle && <p className="text-sm text-white/50">{page.subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {demo && (
                <div className="lg:hidden">
                  <DemoBadge onExit={exitDemo} />
                </div>
              )}
              {isAdmin && (
                <Link
                  to="/admin/users"
                  aria-label="Admin"
                  className="focus-ring flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 lg:hidden"
                >
                  <ShieldCheck className="h-5 w-5 text-pink-400" aria-hidden />
                </Link>
              )}
              <Link to="/profile" aria-label="Your profile" className="focus-ring rounded-full lg:hidden">
                <Avatar />
              </Link>
            </div>
          </header>

          {/* Page */}
          <main className="relative min-h-0 flex-1 overflow-y-auto">
            <div className={`mx-auto w-full max-w-5xl px-4 lg:px-10 lg:pb-10 ${inThread ? "pb-3" : "pb-28"}`}>
              {/* Mobile page title (hidden inside an open chat) */}
              <div className={`mb-4 lg:hidden ${inThread || pathname === "/browse" ? "hidden" : ""}`}>
                <BlurText key={page.title} as="h1" text={page.title} className="font-display text-[28px] italic leading-tight" />
                {page.subtitle && <p className="text-sm text-white/50">{page.subtitle}</p>}
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>

        {!inThread && <BottomNav />}
      </div>
    </MotionConfig>
    </ChatProvider>
  );
}

function DemoBadge({ onExit, full = false }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 py-1 pl-3 pr-1 text-xs font-semibold text-amber-200 ${
        full ? "justify-between" : ""
      }`}
    >
      <ShinyText text="Demo mode" className="!text-amber-200/80" />
      <button
        onClick={onExit}
        className="focus-ring flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-white hover:bg-white/20 transition-colors cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden />
        Exit
      </button>
    </div>
  );
}
