import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ProfileCardContent({ profile }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const totalImages = profile.images?.length || 0;

  const handleImageClick = (e) => {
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
    {
      label: "Pets",
      value: profile.petPreference ? `🐾 ${profile.petPreference}` : null,
    },
    { label: "Party Style", value: profile.partyStyle },
    { label: "Communication", value: profile.communicationStyle },
    { label: "Love Language", value: profile.loveLanguage },
    { label: "Intellectual Turn-On", value: profile.intellectualTurnOn },
    { label: "Weekend Vibe", value: profile.weekendVibe },
  ].filter((item) => item.value);

  const getExtraInfoForImage = (index) => {
    const chunkSize = 6;
    const start = (index * chunkSize) % extraInfo.length;
    return extraInfo.slice(start, start + chunkSize);
  };

  const extraInfoToShow = getExtraInfoForImage(currentImageIndex);

  // Normalize interests (array OR string)
  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : typeof profile.interests === "string"
    ? profile.interests
        .split(/[,\|]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <div
      className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl cursor-pointer"
      onClick={handleImageClick}
    >
      {/* Image with fade animation */}
      <AnimatePresence mode="wait">
        {currentImage && (
          <motion.img
            key={currentImageIndex}
            src={currentImage.base64 || currentImage.url || currentImage}
            alt={`${profile.name} ${currentImageIndex + 1}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-[70vh] object-cover z-0 rounded-3xl"
          />
        )}
      </AnimatePresence>

      {/* Bottom gradient overlay */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10" />

      {/* Dot Indicators */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex gap-1">
        {profile.images?.map((_, idx) => (
          <motion.div
            key={idx}
            initial={false}
            animate={{
              width: currentImageIndex === idx ? 18 : 8,
              backgroundColor:
                currentImageIndex === idx ? "#8b5cf6" : "#ffffff",
              boxShadow:
                currentImageIndex === idx
                  ? "0 0 8px rgba(139, 92, 246, 0.8)"
                  : "0 0 4px rgba(0,0,0,0.3)",
            }}
            transition={{ duration: 0.3 }}
            className="h-2 rounded-full"
          />
        ))}
      </div>

      {/* Info Panel */}
      <div className="absolute bottom-0 left-0 w-full z-20 p-4 
        backdrop-blur-md bg-black/30 rounded-b-3xl shadow-lg">

        <h2 className="text-lg font-bold text-white">
          {profile.name}, {profile.age}
        </h2>

        {profile.bio && (
          <p className="text-sm text-white/80 mt-1">{profile.bio}</p>
        )}

        {profile.about && (currentImageIndex === 1 || totalImages === 1) && (
          <div className="mt-2 p-2 rounded-lg border border-white/20 
            bg-white/10 backdrop-blur-sm text-white text-sm shadow-sm">
            <h3 className="font-semibold">✨ About Me:</h3>
            <p className="line-clamp-3">{profile.about}</p>
          </div>
        )}

        {extraInfoToShow.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {extraInfoToShow.map((item, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05 }}
                className="px-3 py-1 rounded-full border border-white/30 
                  bg-white/10 text-white text-xs shadow-sm 
                  backdrop-blur-sm"
              >
                {item.value}
              </motion.div>
            ))}
          </div>
        )}

        {interests.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {interests.map((tag, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-pink-500/40 
                  text-white text-xs backdrop-blur-sm shadow"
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
