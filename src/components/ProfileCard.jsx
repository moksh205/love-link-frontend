import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * ProfileCardContent (improved)
 * - fitMode toggle (cover / contain)
 * - fullscreen modal for inspecting photos (object-contain)
 * - collapsible info panel (so image isn't covered)
 * - preserves swipe/drag, dots, keyboard nav
 *
 * Requires: Tailwind CSS + Framer Motion
 */
export default function ProfileCardContent({ profile = {} }) {
  const images = profile.images ?? [];
  const total = images.length;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [fitMode, setFitMode] = useState("cover"); // "cover" or "contain"
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false); // collapsed by default
  const dragging = useRef(false);

  useEffect(() => {
    if (index >= total) setIndex(Math.max(0, total - 1));
  }, [total]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Escape" && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total, isFullscreen]);

  const prev = () => {
    if (!total) return;
    setDirection(-1);
    setIndex((i) => (i === 0 ? total - 1 : i - 1));
  };
  const next = () => {
    if (!total) return;
    setDirection(1);
    setIndex((i) => (i === total - 1 ? 0 : i + 1));
  };

  const handleDragEnd = (e, info) => {
    dragging.current = false;
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    if (offset > 120 || velocity > 800) prev();
    else if (offset < -120 || velocity < -800) next();
  };

  const handleClick = (e) => {
    // prevent quick taps when dragging
    if (dragging.current) return;
    // click left/right half: quick nav
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width / 2) prev();
    else next();
  };

  const getSrc = (img) => img?.base64 || img?.url || img || "";

  // extra info same as your list
  const extraInfo = [
    { label: "Branch", value: profile.branch },
    { label: "Zodiac", value: profile.zodiacSign },
    { label: "Relationship Goal", value: profile.relationshipGoal },
    { label: "Pets", value: profile.petPreference ? `🐾 ${profile.petPreference}` : null },
    { label: "Party Style", value: profile.partyStyle },
    { label: "Communication", value: profile.communicationStyle },
    { label: "Love Language", value: profile.loveLanguage },
    { label: "Intellectual Turn-On", value: profile.intellectualTurnOn },
    { label: "Weekend Vibe", value: profile.weekendVibe },
  ].filter((i) => i.value);

  const chunkSize = 6;
  const getExtraInfoFor = (i) => {
    if (!extraInfo.length) return [];
    const start = (i * chunkSize) % extraInfo.length;
    const end = start + chunkSize;
    return end <= extraInfo.length
      ? extraInfo.slice(start, end)
      : [...extraInfo.slice(start), ...extraInfo.slice(0, end - extraInfo.length)];
  };
  const extraInfoToShow = getExtraInfoFor(index);

  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : typeof profile.interests === "string"
    ? profile.interests.split(/[,\|]/).map((s) => s.trim()).filter(Boolean)
    : [];

  // Animations
  const variants = {
    enter: (dir) => ({ x: dir > 0 ? 300 : -300, opacity: 0, scale: 0.99 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (dir) => ({ x: dir > 0 ? -300 : 300, opacity: 0, scale: 0.99 }),
  };

  return (
    <>
      {/* CARD */}
      <div
        className="relative w-full max-w-[560px] mx-auto rounded-2xl overflow-hidden shadow-xl bg-black select-none"
        role="button"
        tabIndex={0}
      >
        {/* IMAGE AREA */}
        <div
          className="relative w-full h-[68vh] sm:h-[60vh] md:h-[66vh] bg-black flex items-center justify-center"
          onClick={handleClick}
        >
          <AnimatePresence custom={direction} mode="wait">
            {total ? (
              <motion.div
                key={index}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <motion.div
                  className="absolute inset-0"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragStart={() => (dragging.current = true)}
                  onDragEnd={handleDragEnd}
                  whileTap={{ scale: 0.997 }}
                >
                  {/* container ensures no whitespace; img uses object-fit according to fitMode */}
                  <div className="w-full h-full flex items-center justify-center bg-black">
                    <img
                      src={getSrc(images[index])}
                      alt={`${profile.name ?? "Profile"} photo ${index + 1}`}
                      loading="lazy"
                      className={`max-w-full max-h-full block ${fitMode === "cover" ? "object-cover w-full h-full" : "object-contain"} `}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1200'><rect width='100%' height='100%' fill='%23333'/><text x='50%' y='50%' font-size='22' fill='%23fff' text-anchor='middle'>Image not available</text></svg>";
                      }}
                    />
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="noimg"
                initial={{ opacity: 0.6 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center text-white/80"
              >
                <div className="text-5xl mb-2">📷</div>
                <div className="text-sm">No photos yet</div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* gradient so text is readable */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

          {/* controls top-right: fit toggle + fullscreen + page count */}
          <div className="absolute top-3 right-3 z-40 flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFitMode((f) => (f === "cover" ? "contain" : "cover"));
              }}
              className="px-2 py-1 rounded-md text-xs bg-black/40 border border-white/10 text-white"
              title="toggle fit (cover / contain)"
            >
              {fitMode === "cover" ? "Cover" : "Fit"}
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsFullscreen(true);
              }}
              className="px-2 py-1 rounded-md text-xs bg-black/40 border border-white/10 text-white"
              title="open fullscreen"
            >
              View
            </button>

            <div className="ml-2 text-xs text-white/80 bg-black/30 px-2 py-1 rounded-md border border-white/10">
              {total ? `${index + 1} / ${total}` : "0 / 0"}
            </div>
          </div>

          {/* dots centered top */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 flex gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setDirection(i > index ? 1 : -1);
                  setIndex(i);
                }}
                className="focus:outline-none"
                aria-label={`go to image ${i + 1}`}
              >
                <motion.span
                  initial={false}
                  animate={{
                    width: index === i ? 20 : 8,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: index === i ? "#8b5cf6" : "#ffffff",
                    boxShadow: index === i ? "0 0 8px rgba(139,92,246,0.8)" : "0 0 3px rgba(0,0,0,0.35)",
                  }}
                  transition={{ duration: 0.2 }}
                  className="inline-block"
                />
              </button>
            ))}
          </div>

          {/* invisible clickable halves for quick taps */}
          <div
            className="absolute inset-y-0 left-0 w-1/2 z-30"
            onClick={(e) => {
              e.stopPropagation();
              if (dragging.current) return;
              prev();
            }}
          />
          <div
            className="absolute inset-y-0 right-0 w-1/2 z-30"
            onClick={(e) => {
              e.stopPropagation();
              if (dragging.current) return;
              next();
            }}
          />
        </div>

        {/* COLLAPSIBLE INFO PANEL */}
        <motion.div
          initial={{ y: 80 }}
          animate={{ y: infoOpen ? 0 : 40 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="absolute left-0 bottom-0 w-full z-50"
        >
          <div className="p-3 backdrop-blur-md bg-black/50 border-t border-white/10 rounded-t-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-white font-semibold">
                    {profile.name ?? "No name"}, {profile.age ?? ""}
                  </h3>
                  <span className="text-xs text-white/70">• {profile.location ?? ""}</span>
                </div>
                {profile.bio && <p className="text-xs text-white/80 mt-1 line-clamp- info-clamp">{profile.bio}</p>}
              </div>

              <div className="flex flex-col items-end gap-2">
                <button
                  onClick={() => setInfoOpen((s) => !s)}
                  className="text-xs px-2 py-1 rounded-md bg-white/6 text-white border border-white/8"
                >
                  {infoOpen ? "Hide" : "Info"}
                </button>
              </div>
            </div>

            {/* expanded details */}
            <AnimatePresence>
              {infoOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="mt-3"
                >
                  {profile.about && (
                    <div className="mb-2 p-2 rounded-md bg-white/3 border border-white/8 text-white text-sm">
                      <div className="font-semibold">✨ About Me</div>
                      <div className="text-[13px] mt-1">{profile.about}</div>
                    </div>
                  )}

                  {extraInfoToShow.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {extraInfoToShow.map((it, i) => (
                        <div key={i} className="px-2 py-1 rounded-md bg-white/4 border border-white/8 text-white text-xs">
                          <div className="font-medium text-[12px]">{it.label}</div>
                          <div className="text-[12px] text-white/90">{it.value}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {interests.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {interests.slice(0, 10).map((t, i) => (
                        <span key={i} className="px-3 py-1 rounded-full bg-pink-500/30 text-white text-xs">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* FULLSCREEN VIEWER */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setIsFullscreen(false)}
          >
            <motion.img
              src={getSrc(images[index])}
              alt={`${profile.name ?? "Profile"} fullscreen ${index + 1}`}
              initial={{ scale: 0.98 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.98 }}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="absolute top-6 right-6 text-white/80 text-sm">
              <button
                onClick={() => setIsFullscreen(false)}
                className="px-3 py-1 rounded-md bg-white/6 border border-white/10"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
