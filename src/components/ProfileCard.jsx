import { useState, useRef } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";

export default function ProfileCardContent({ profile, onLike, onPass }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const totalImages = profile.images?.length || 0;

  // drag/swipe controls
  const controls = useAnimation();
  const isDragging = useRef(false);
  const SWIPE_THRESHOLD = 120; // px

  // change this to "center", "center top", "center bottom" etc. to tune how images crop
  const DEFAULT_IMAGE_POSITION = "center top";

  const handleImageClick = (e) => {
    if (isDragging.current) return;
    if (e.target.closest(".info-panel")) return;

    const bounds = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - bounds.left;

    if (clickX < bounds.width / 2) {
      setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
    } else {
      setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
    }
  };

  const currentImage = profile.images?.[currentImageIndex];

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
  ].filter((item) => item.value);

  const getExtraInfoForImage = (index) => {
    const chunkSize = 6;
    if (!extraInfo.length) return [];
    const start = (index * chunkSize) % extraInfo.length;
    return extraInfo.slice(start, start + chunkSize);
  };

  const extraInfoToShow = getExtraInfoForImage(currentImageIndex);

  // Normalize interests (array OR string)
  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : typeof profile.interests === "string"
    ? profile.interests.split(/[,\|]/).map((s) => s.trim()).filter(Boolean)
    : [];

  const handleDragStart = () => {
    isDragging.current = true;
  };
  const handleDragEnd = async (event, info) => {
    isDragging.current = false;

    if (info.offset.x > SWIPE_THRESHOLD) {
      await controls.start({
        x: 1000,
        rotate: 18,
        opacity: 0,
        transition: { duration: 0.28 },
      });
      onLike?.(profile);
      return;
    }

    if (info.offset.x < -SWIPE_THRESHOLD) {
      await controls.start({
        x: -1000,
        rotate: -18,
        opacity: 0,
        transition: { duration: 0.28 },
      });
      onPass?.(profile);
      return;
    }

    controls.start({ x: 0, rotate: 0, transition: { type: "spring", stiffness: 350, damping: 28 } });
  };

  // build background-image url (handles base64/url/string)
  const bgUrl = currentImage ? `url("${currentImage.base64 || currentImage.url || currentImage}")` : null;

  return (
    <motion.div
      className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl cursor-grab"
      onClick={handleImageClick}
      animate={controls}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.3}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      whileTap={{ cursor: "grabbing" }}
      style={{ background: "linear-gradient(135deg,#2b0f3a 0%, #5a1a6d 60%)" }} // fallback behind images (nice purple gradient)
    >
      {/* Image as background layer (fills card reliably) */}
      <AnimatePresence mode="wait">
        {currentImage ? (
          <motion.div
            key={currentImageIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: bgUrl,
              backgroundSize: "cover",
              backgroundPosition: DEFAULT_IMAGE_POSITION,
              backgroundRepeat: "no-repeat",
              // ensure rounded corners clip background
              borderRadius: "1rem",
            }}
          />
        ) : (
          <motion.div
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-0 flex items-center justify-center text-white rounded-3xl"
            style={{ background: "linear-gradient(180deg,#1f2937, #111827)" }}
          >
            <div className="text-center">
              <div className="text-xl font-bold">{profile.name}</div>
              <div className="text-sm opacity-80">No photo</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom gradient overlay (only bottom area) */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10 pointer-events-none" />

      {/* Dot Indicators (top center) */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {profile.images?.map((_, idx) => (
          <motion.div
            key={idx}
            initial={false}
            animate={{
              width: currentImageIndex === idx ? 18 : 8,
              backgroundColor: currentImageIndex === idx ? "#8b5cf6" : "#ffffff",
              boxShadow: currentImageIndex === idx ? "0 0 8px rgba(139,92,246,0.85)" : "0 0 4px rgba(0,0,0,0.35)",
            }}
            transition={{ duration: 0.22 }}
            className="h-2 rounded-full"
          />
        ))}
      </div>

      {/* Info Panel (clicks inside shouldn't change image) */}
      <div
        className="absolute bottom-0 left-0 w-full z-20 p-4 info-panel
          backdrop-blur-md bg-black/30 rounded-b-3xl shadow-lg"
      >
        <h2 className="text-lg font-bold text-white">
          {profile.name}, {profile.age}
        </h2>

        {profile.bio && <p className="text-sm text-white/80 mt-1">{profile.bio}</p>}

        {profile.about && (currentImageIndex === 1 || totalImages === 1) && (
          <div className="mt-2 p-2 rounded-lg border border-white/20 bg-white/10 backdrop-blur-sm text-white text-sm shadow-sm">
            <h3 className="font-semibold">✨ About Me:</h3>
            <p className="line-clamp-3">{profile.about}</p>
          </div>
        )}

        {extraInfoToShow.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {extraInfoToShow.map((item, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.04 }}
                className="px-3 py-1 rounded-full border border-white/30 bg-white/10 text-white text-xs shadow-sm backdrop-blur-sm"
              >
                {item.value}
              </motion.div>
            ))}
          </div>
        )}

        {interests.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {interests.map((tag, i) => (
              <span key={i} className="px-3 py-1 rounded-full bg-pink-500/40 text-white text-xs backdrop-blur-sm shadow">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
