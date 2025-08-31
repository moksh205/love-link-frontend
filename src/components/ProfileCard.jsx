import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Swipeable, full-bleed profile card optimized for dating app UX.
 * - Proper image sizing using object-cover to avoid whitespace
 * - Drag/swipe to change images (mobile + desktop)
 * - Clickable dots + keyboard nav (← →)
 * - Prevents accidental click after dragging
 * - Graceful fallback if no images
 *
 * Requires: Tailwind CSS + Framer Motion
 */
export default function ProfileCardContent({ profile }) {
  const images = profile?.images ?? [];
  const totalImages = images.length;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0); // +1 right, -1 left — used for enter/exit animation
  const isDragging = useRef(false);
  const containerRef = useRef(null);

  useEffect(() => {
    // Clamp index if images length changes
    if (index >= totalImages) setIndex(totalImages - 1 >= 0 ? totalImages - 1 : 0);
  }, [totalImages, index]);

  useEffect(() => {
    // keyboard navigation
    const onKey = (e) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, totalImages]);

  const prev = () => {
    if (totalImages === 0) return;
    setDirection(-1);
    setIndex((i) => (i === 0 ? totalImages - 1 : i - 1));
  };

  const next = () => {
    if (totalImages === 0) return;
    setDirection(1);
    setIndex((i) => (i === totalImages - 1 ? 0 : i + 1));
  };

  // Called after a drag finishes
  const handleDragEnd = (event, info) => {
    isDragging.current = false;
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    // swipe threshold (px) or strong velocity
    if (offset > 100 || velocity > 800) {
      prev();
    } else if (offset < -100 || velocity < -800) {
      next();
    }
  };

  // Prevent onClick from firing when the user was dragging
  const handleClick = (e) => {
    if (isDragging.current) return;
    // click left / right for quick taps (optional)
    const bounds = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - bounds.left;
    if (clickX < bounds.width / 2) prev();
    else next();
  };

  // extraInfo - same as your previous logic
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

  const getExtraInfoForImage = (idx) => {
    if (!extraInfo.length) return [];
    const chunkSize = 6;
    const start = (idx * chunkSize) % extraInfo.length;
    const end = start + chunkSize;
    return end <= extraInfo.length
      ? extraInfo.slice(start, end)
      : [...extraInfo.slice(start), ...extraInfo.slice(0, end - extraInfo.length)];
  };
  const extraInfoToShow = getExtraInfoForImage(index);

  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : typeof profile.interests === "string"
    ? profile.interests.split(/[,\|]/).map((s) => s.trim()).filter(Boolean)
    : [];

  // animation variants (slide depending on direction)
  const variants = {
    enter: (dir) => ({ x: dir > 0 ? 300 : -300, opacity: 0, scale: 0.98 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (dir) => ({ x: dir > 0 ? -300 : 300, opacity: 0, scale: 0.98 }),
  };

  // helper to render current image src
  const getImgSrc = (img) => img?.base64 || img?.url || img;

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[540px] mx-auto rounded-3xl overflow-hidden shadow-2xl select-none bg-black"
      // onClick at container level (will be ignored if we just dragged)
      onClick={handleClick}
      role="button"
      tabIndex={0}
    >
      {/* IMAGE AREA: fixed height + object-cover to avoid odd whitespace */}
      <div className="relative w-full h-[70vh] sm:h-[60vh] md:h-[70vh] lg:h-[75vh] bg-gray-900">
        <AnimatePresence custom={direction} mode="wait">
          {totalImages > 0 ? (
            <motion.div
              key={index}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35 }}
              className="absolute inset-0"
            >
              <motion.div
                className="absolute inset-0"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragStart={() => (isDragging.current = true)}
                onDragEnd={handleDragEnd}
                whileTap={{ scale: 0.995 }}
              >
                <img
                  src={getImgSrc(images[index])}
                  alt={`${profile.name} ${index + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center block"
                  // fallback: if image fails to load, show background color (could extend to show placeholder)
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1200'><rect width='100%' height='100%' fill='%234b5563'/><text x='50%' y='50%' font-size='24' fill='%23fff' text-anchor='middle'>Image not available</text></svg>";
                  }}
                />
              </motion.div>
            </motion.div>
          ) : (
            // fallback when no images
            <motion.div
              key="no-image"
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center text-white/80"
            >
              <div className="text-center px-6">
                <div className="mb-4 text-6xl">🙈</div>
                <div className="text-sm">No photos yet</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* gradient overlay to make text readable */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />

        {/* DOTS */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                setDirection(i > index ? 1 : -1);
                setIndex(i);
              }}
              aria-label={`go to image ${i + 1}`}
              className="focus:outline-none"
            >
              <motion.span
                initial={false}
                animate={{
                  width: index === i ? 20 : 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: index === i ? "#8b5cf6" : "#ffffff",
                  boxShadow:
                    index === i ? "0 0 8px rgba(139,92,246,0.8)" : "0 0 4px rgba(0,0,0,0.3)",
                }}
                transition={{ duration: 0.25 }}
                className="inline-block"
              />
            </button>
          ))}
        </div>

        {/* left / right invisible clickable zones (for quick taps) */}
        <div
          className="absolute inset-y-0 left-0 w-1/2 z-20"
          onClick={(e) => {
            e.stopPropagation();
            if (isDragging.current) return;
            prev();
          }}
        />
        <div
          className="absolute inset-y-0 right-0 w-1/2 z-20"
          onClick={(e) => {
            e.stopPropagation();
            if (isDragging.current) return;
            next();
          }}
        />
      </div>

      {/* INFO PANEL */}
      <div className="absolute bottom-0 left-0 w-full z-40 p-3 backdrop-blur-md bg-black/40 border-t border-white/10 rounded-t-2xl flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white drop-shadow-sm">
            {profile.name}, {profile.age}
          </h2>
          {/* small action hint */}
          <div className="text-xs text-white/70">Swipe ← →</div>
        </div>

        {profile.bio && <p className="text-xs text-white/80 line-clamp-2">{profile.bio}</p>}

        {profile.about && (index === 1 || totalImages === 1) && (
          <div className="mt-1 p-2 rounded-lg border border-white/10 bg-white/5 text-white text-xs shadow-sm">
            <h3 className="font-semibold text-sm">✨ About Me:</h3>
            <p className="line-clamp-3 text-[13px]">{profile.about}</p>
          </div>
        )}

        {extraInfoToShow.length > 0 && (
          <div className="mt-1 grid grid-cols-2 gap-2">
            {extraInfoToShow.map((item, i) => (
              <div
                key={i}
                className="px-2 py-1 rounded-lg border border-white/10 bg-white/5 text-white text-xs flex items-center justify-center"
              >
                {item.value}
              </div>
            ))}
          </div>
        )}

        {interests.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-2">
            {interests.slice(0, 10).map((tag, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-pink-500/30 text-white text-[11px] backdrop-blur-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
