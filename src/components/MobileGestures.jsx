// Phone gestures for the whole app:
//  • Pull down at the top of a page  → refresh the page
//  • Swipe right from the left edge  → go back to the previous page
// Skipped inside pop-ups, inputs, and anything marked with data-no-gesture (e.g. the swipe cards).
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowDown, ChevronLeft, RotateCw } from "lucide-react";

const PULL_TRIGGER = 80; // px (after resistance) needed to refresh
const BACK_TRIGGER = 90; // px needed to go back
const EDGE = 28; // px from the left edge where a back-swipe may start

// Nearest scrollable parent of the touched element
function scrollParent(el) {
  while (el && el !== document.body) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) return el;
    el = el.parentElement;
  }
  return null;
}

const canGoBack = () => (window.history.state?.idx ?? 0) > 0;

export default function MobileGestures() {
  const navigate = useNavigate();
  const pullRef = useRef(null);
  const backRef = useRef(null);
  const [refreshing, setRefreshing] = useState(false);
  const g = useRef(null); // current gesture

  useEffect(() => {
    const setPull = (d) => {
      const el = pullRef.current;
      if (!el) return;
      const p = Math.min(d / PULL_TRIGGER, 1);
      el.style.opacity = String(p);
      el.style.transform = `translate(-50%, ${Math.min(d, PULL_TRIGGER + 20) - 56}px) rotate(${p * 180}deg)`;
      el.dataset.ready = p >= 1 ? "1" : "0";
    };
    const setBack = (d) => {
      const el = backRef.current;
      if (!el) return;
      const p = Math.min(d / BACK_TRIGGER, 1);
      el.style.opacity = String(p);
      el.style.transform = `translate(${Math.min(d, BACK_TRIGGER + 10) * 0.6 - 44}px, -50%) scale(${0.7 + p * 0.3})`;
      el.dataset.ready = p >= 1 ? "1" : "0";
    };
    const reset = () => {
      setPull(0);
      setBack(0);
      g.current = null;
    };

    const onStart = (e) => {
      if (e.touches.length !== 1) return (g.current = null);
      const t = e.touches[0];
      const target = e.target;
      if (target.closest?.('[data-no-gesture], [role="dialog"], input, textarea, select')) return (g.current = null);
      const sp = scrollParent(target);
      g.current = {
        x: t.clientX,
        y: t.clientY,
        mode: null,
        atTop: !sp || sp.scrollTop <= 0,
        fromEdge: t.clientX <= EDGE && canGoBack(),
        dx: 0,
        dy: 0,
      };
    };

    const onMove = (e) => {
      const s = g.current;
      if (!s) return;
      const t = e.touches[0];
      const dx = t.clientX - s.x;
      const dy = t.clientY - s.y;
      s.dx = dx;
      s.dy = dy;

      // Decide what this gesture is after a small movement
      if (!s.mode && Math.hypot(dx, dy) > 10) {
        if (s.fromEdge && dx > 0 && Math.abs(dx) > Math.abs(dy)) s.mode = "back";
        else if (s.atTop && dy > 0 && Math.abs(dy) > Math.abs(dx)) s.mode = "pull";
        else s.mode = "none";
      }
      if (s.mode === "pull") setPull(dy * 0.5);
      if (s.mode === "back") setBack(dx);
    };

    const onEnd = () => {
      const s = g.current;
      if (s?.mode === "pull" && s.dy * 0.5 >= PULL_TRIGGER) {
        setRefreshing(true);
        if (pullRef.current) pullRef.current.style.transform = `translate(-50%, ${PULL_TRIGGER - 40}px)`;
        setTimeout(() => window.location.reload(), 250);
        g.current = null;
        return;
      }
      if (s?.mode === "back" && s.dx >= BACK_TRIGGER) navigate(-1);
      reset();
    };

    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: true });
    document.addEventListener("touchend", onEnd, { passive: true });
    document.addEventListener("touchcancel", reset, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", reset);
    };
  }, [navigate]);

  return (
    <>
      {/* Pull-to-refresh bubble */}
      <div
        ref={pullRef}
        aria-hidden
        className="pointer-events-none fixed left-1/2 top-[env(safe-area-inset-top)] z-[70] flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-surface-2/95 text-white opacity-0 shadow-xl shadow-black/50 transition-[background] data-[ready=1]:bg-gradient-to-br data-[ready=1]:from-pink-500 data-[ready=1]:to-violet-500"
        style={{ transform: "translate(-50%, -56px)" }}
      >
        {refreshing ? <RotateCw className="h-5 w-5 animate-spin" /> : <ArrowDown className="h-5 w-5" />}
      </div>

      {/* Swipe-back bubble */}
      <div
        ref={backRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-1/2 z-[70] flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-surface-2/95 text-white opacity-0 shadow-xl shadow-black/50 data-[ready=1]:bg-gradient-to-br data-[ready=1]:from-pink-500 data-[ready=1]:to-violet-500"
        style={{ transform: "translate(-44px, -50%)" }}
      >
        <ChevronLeft className="h-6 w-6" />
      </div>
    </>
  );
}
