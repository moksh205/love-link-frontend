import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Dating-style Profile Card
 * - Robust image display (object-cover by default; toggle to contain)
 * - Swipe images by dragging left/right (velocity + offset)
 * - Click dots to jump; fullscreen viewer on double-click
 * - Action buttons: Like / Pass callbacks (console by default)
 *
 * Requires: Tailwind CSS + Framer Motion
 */
export default function ProfileCardContent({
  profile = {},
  onLike = (p) => console.log("LIKE", p?.name),
  onPass = (p) => console.log("PASS", p?.name),
}) {
  const images = Array.isArray(profile.images) ? profile.images : [];
  const total = images.length;
  const [i, setI] = useState(0);
  const [fit, setFit] = useState("cover"); // "cover" or "contain"
  const [isFullscreen, setIsFullscreen] = useState(false);
  const dragging = useRef(false);

  useEffect(() => {
    if (i >= total && total > 0) setI(total - 1);
    if (total === 0) setI(0);
  }, [total, i]);

  // change image helpers
  const prev = () => setI((s) => (s === 0 ? Math.max(0, total - 1) : s - 1));
  const next = () => setI((s) => (s >= total - 1 ? 0 : s + 1));

  const getSrc = (img) => (img && (img.base64 || img.url || img)) || placeholder;

  // drag end for image carousel
  const onDragEnd = (e, info) => {
    dragging.current = false;
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    // left swipe -> next image
    if (offset < -80 || velocity < -500) next();
    else if (offset > 80 || velocity > 500) prev();
  };

  const onDragStart = () => {
    dragging.current = true;
  };

  // fullscreen on double click / double tap
  const handleDoubleClick = (e) => {
    e.stopPropagation();
    setIsFullscreen(true);
  };

  // if there are no images, show nice placeholder
  const imageToShow = total ? getSrc(images[i]) : placeholder;

  return (
    <>
      <div className="max-w-md mx-auto">
        <motion.div
          className="relative rounded-2xl overflow-hidden shadow-xl bg-black"
          initial={{ opacity: 0.98 }}
          animate={{ opacity: 1 }}
        >
          {/* IMAGE AREA */}
          <div className="relative w-full h-[68vh] sm:h-[60vh] md:h-[72vh] bg-gray-900">
            <AnimatePresence mode="wait">
              <motion.div
                key={i + "-" + imageToShow}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.28 }}
                className="absolute inset-0"
              >
                <motion.div
                  className="w-full h-full"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.15}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  whileTap={{ scale: 0.995 }}
                >
                  <img
                    src={imageToShow}
                    alt={`${profile.name ?? "Profile"} ${i + 1}`}
                    onDoubleClick={handleDoubleClick}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = placeholder;
                    }}
                    className={`w-full h-full block ${fit === "cover" ? "object-cover" : "object-contain"} object-center bg-gray-800`}
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* top controls */}
            <div className="absolute top-3 right-3 z-30 flex gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFit((f) => (f === "cover" ? "contain" : "cover"));
                }}
                className="px-2 py-1 rounded-md bg-black/40 border border-white/10 text-xs text-white"
                title="Toggle fit"
              >
                {fit === "cover" ? "Cover" : "Fit"}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFullscreen(true);
                }}
                className="px-2 py-1 rounded-md bg-black/40 border border-white/10 text-xs text-white"
                title="Fullscreen"
              >
                View
              </button>
            </div>

            {/* dots */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex gap-2">
              {Array.from({ length: Math.max(1, total) }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (total) setI(idx);
                  }}
                  className="focus:outline-none"
                  aria-label={`go to ${idx + 1}`}
                >
                  <span
                    className={`inline-block h-2 ${i === idx ? "w-6 bg-purple-500 shadow-lg" : "w-2 bg-white/80"} rounded-full`}
                  />
                </button>
              ))}
            </div>

            {/* left/right quick tap zones */}
            <div
              className="absolute inset-y-0 left-0 w-1/2 z-20"
              onClick={(e) => {
                e.stopPropagation();
                if (!dragging.current) prev();
              }}
            />
            <div
              className="absolute inset-y-0 right-0 w-1/2 z-20"
              onClick={(e) => {
                e.stopPropagation();
                if (!dragging.current) next();
              }}
            />

            {/* action buttons (like / pass) */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-6">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPass(profile);
                }}
                className="w-14 h-14 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-xl text-white transform hover:scale-105 active:scale-95"
                title="Pass"
              >
                ✕
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onLike(profile);
                }}
                className="w-16 h-16 rounded-full bg-pink-500 flex items-center justify-center text-2xl text-white shadow-2xl transform hover:scale-105 active:scale-95"
                title="Like"
              >
                ♥
              </button>
            </div>
          </div>

          {/* INFO PANEL */}
          <div className="p-3 bg-gradient-to-t from-black/70 to-transparent">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-white font-bold text-lg">{profile.name ?? "No name"}</h3>
                  {profile.age && <span className="text-sm text-white/80">, {profile.age}</span>}
                </div>
                {profile.location && <div className="text-xs text-white/70 mt-1">{profile.location}</div>}
              </div>
              <div className="text-xs text-white/60">Swipe photos →</div>
            </div>

            {profile.bio && <p className="mt-2 text-sm text-white/80 line-clamp-2">{profile.bio}</p>}

            <div className="mt-3 flex flex-wrap gap-2">
              {(profile.interests ?? []).slice(0, 8).map((t, idx) => (
                <span key={idx} className="text-xs px-3 py-1 rounded-full bg-white/6 text-white">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* FULLSCREEN */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            className="fixed inset-0 z-[1000] bg-black/95 flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFullscreen(false)}
          >
            <motion.img
              src={imageToShow}
              alt="fullscreen"
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setIsFullscreen(false)}
              className="absolute top-6 right-6 px-3 py-1 rounded-md bg-white/6 border border-white/10 text-white"
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ----------------------
   tiny built-in placeholder
   ---------------------- */
const placeholder =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='1600'><rect width='100%' height='100%' fill='#111827'/><text x='50%' y='50%' font-size='32' fill='#ffffff' text-anchor='middle' font-family='Arial'>No image</text></svg>`
  );
