import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { RotateCcw, SearchX } from "lucide-react";
import axiosInstance from "../utils/axios";
import MatchPopup from "./MatchPopup";
import { EmptyState } from "./ui";

const UNDO_MS = 5000; // how long the Undo button stays

const exitVariants = {
  exit: (dir) => ({
    x: dir.x * 700,
    y: dir.y * 800,
    rotate: dir.x * 25,
    opacity: 0,
    transition: { duration: 0.35, ease: "easeIn" },
  }),
};

export default function Stack({
  cardsData = [],
  cardDimensions = { width: 320, height: 500 },
  sensitivity = 140,
  renderCard,
}) {
  const [cards, setCards] = useState([]);
  const [exitDir, setExitDir] = useState({ x: 0, y: 0 });
  const [matchUser, setMatchUser] = useState(null);
  const [showMatchPopup, setShowMatchPopup] = useState(false);

  useEffect(() => {
    setCards(cardsData);
  }, [cardsData]);

  const sendActionToAPI = async (profile, actionType) => {
    try {
      const res = await axiosInstance.post(`/actions/${profile.id}`, null, {
        params: { actionType },
      });
      if (res?.data?.message && res.data.message.toLowerCase().includes("match")) {
        setMatchUser({ ...profile });
        setShowMatchPopup(true);
      }
    } catch {
      // swipe failed silently
    }
  };

  // Undo: a swipe is only sent to the server after UNDO_MS, so it can be taken back
  const pendingRef = useRef(null); // { card, actionType, timer }
  const [pending, setPending] = useState(null);

  const commitPending = () => {
    const p = pendingRef.current;
    if (!p) return;
    clearTimeout(p.timer);
    pendingRef.current = null;
    setPending(null);
    sendActionToAPI(p.card, p.actionType);
  };

  // Leaving the page sends any swipe that is still waiting
  useEffect(() => () => commitPending(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const act = (card, actionType) => {
    if (!card) return;
    commitPending(); // only the last swipe can be undone
    setExitDir(
      actionType === "LIKE" ? { x: 1, y: 0 } : actionType === "NOPE" ? { x: -1, y: 0 } : { x: 0, y: -1 }
    );
    setCards((prev) => prev.slice(1));
    const p = { card, actionType, timer: setTimeout(commitPending, UNDO_MS) };
    pendingRef.current = p;
    setPending(p);
  };

  const undo = () => {
    const p = pendingRef.current;
    if (!p) return;
    clearTimeout(p.timer);
    pendingRef.current = null;
    setPending(null);
    setCards((prev) => [p.card, ...prev]);
  };

  const visible = cards.slice(0, 3);

  return (
    <>
      <div className="flex flex-col items-center gap-6">
        <div
          data-no-gesture // card drags shouldn't trigger pull-to-refresh / swipe-back
          className="relative"
          style={{ width: cardDimensions.width, height: cardDimensions.height }}
        >
          <AnimatePresence custom={exitDir}>
            {visible.map((card, index) => (
              <SwipeCard
                key={card.id ?? `card-${index}`}
                index={index}
                sensitivity={sensitivity}
                onAction={(type) => act(card, type)}
              >
                {renderCard ? renderCard(card) : null}
              </SwipeCard>
            ))}
          </AnimatePresence>

          {/* Undo last swipe */}
          <AnimatePresence>
            {pending && (
              <motion.button
                key={pending.card.id}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.9 }}
                onClick={undo}
                aria-label={`Undo ${pending.actionType === "NOPE" ? "pass" : "like"} on ${pending.card.name}`}
                className="focus-ring absolute bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 overflow-hidden rounded-full border border-white/20 bg-black/60 py-2.5 pl-3.5 pr-4 text-sm font-semibold text-white shadow-xl backdrop-blur-md cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden />
                Undo {pending.actionType === "NOPE" ? "pass" : pending.actionType === "SUPERLIKE" ? "super like" : "like"}
                {/* time left */}
                <motion.span
                  className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-pink-400 to-violet-400"
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: UNDO_MS / 1000, ease: "linear" }}
                />
              </motion.button>
            )}
          </AnimatePresence>

          {cards.length === 0 && (
            <div className="absolute inset-0 flex items-center">
              <div className="w-full">
                <EmptyState icon={SearchX} title="You're all caught up" text="No more profiles for now. Check back soon!" />
              </div>
            </div>
          )}
        </div>
      </div>

      <MatchPopup visible={showMatchPopup} user={matchUser} onClose={() => setShowMatchPopup(false)} />
    </>
  );
}

function SwipeCard({ index, sensitivity, onAction, children }) {
  const isTop = index === 0;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const likeOpacity = useTransform(x, [30, 120], [0, 1]);
  const nopeOpacity = useTransform(x, [-30, -120], [0, 1]);
  const superOpacity = useTransform(y, [-40, -140], [0, 1]);

  const handleDragEnd = (_, { offset }) => {
    if (offset.y < -sensitivity && Math.abs(offset.x) < sensitivity) onAction("SUPERLIKE");
    else if (offset.x > sensitivity) onAction("LIKE");
    else if (offset.x < -sensitivity) onAction("NOPE");
  };

  return (
    <motion.div
      className={`absolute inset-0 ${isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"}`}
      style={{ x, y, rotate, zIndex: 10 - index }}
      variants={exitVariants}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1 - index * 0.05, y: index * 14, opacity: index > 1 ? 0.6 : 1 }}
      exit="exit"
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      drag={isTop}
      dragSnapToOrigin
      dragElastic={0.7}
      onDragEnd={isTop ? handleDragEnd : undefined}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-surface-2 shadow-2xl shadow-black/60 ring-1 ring-white/10">
        {children}

        {isTop && (
          <>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="pointer-events-none absolute left-5 top-8 z-30 -rotate-12 rounded-xl border-4 border-emerald-400 px-3 py-1 text-3xl font-extrabold tracking-wider text-emerald-400"
            >
              LIKE
            </motion.div>
            <motion.div
              style={{ opacity: nopeOpacity }}
              className="pointer-events-none absolute right-5 top-8 z-30 rotate-12 rounded-xl border-4 border-pink-500 px-3 py-1 text-3xl font-extrabold tracking-wider text-pink-500"
            >
              NOPE
            </motion.div>
            <motion.div
              style={{ opacity: superOpacity }}
              className="pointer-events-none absolute bottom-40 left-1/2 z-30 -translate-x-1/2 rounded-xl border-4 border-sky-400 px-3 py-1 text-2xl font-extrabold tracking-wider text-sky-400"
            >
              SUPER LIKE
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
}
