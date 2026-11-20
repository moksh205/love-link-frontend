import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserRound } from "lucide-react";
import { photoSrc } from "./ui";

export default function ProfileCardContent({ profile }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = (profile.images || []).map(photoSrc).filter(Boolean);
  const totalImages = images.length;

  // Tap left/right half to switch photos
  const handleImageClick = (e) => {
    if (totalImages < 2) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - bounds.left;
    setCurrentImageIndex((prev) =>
      clickX < bounds.width / 2 ? (prev === 0 ? totalImages - 1 : prev - 1) : (prev + 1) % totalImages
    );
  };

  const extraInfo = [
    profile.branch,
    profile.zodiacSign,
    profile.relationshipGoal,
    profile.petPreference,
    profile.partyStyle,
    profile.communicationStyle,
    profile.loveLanguage,
    profile.intellectualTurnOn,
    profile.weekendVibe,
  ].filter(Boolean);

  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : typeof profile.interests === "string"
    ? profile.interests.split(/[,|]/).map((s) => s.trim()).filter(Boolean)
    : [];

  // Show a different set of details on each photo
  const chunk = 4;
  const start = extraInfo.length ? (currentImageIndex * chunk) % extraInfo.length : 0;
  const chips = [...extraInfo.slice(start, start + chunk), ...(currentImageIndex === 0 ? interests.slice(0, 4) : [])];
  const bio = profile.bio || profile.about;

  return (
    <div className="relative h-full w-full select-none" onClick={handleImageClick}>
      <AnimatePresence initial={false}>
        {images[currentImageIndex] ? (
          <motion.img
            key={currentImageIndex}
            src={images[currentImageIndex]}
            alt={`${profile.name} photo ${currentImageIndex + 1}`}
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-2">
            <UserRound className="h-16 w-16 text-white/20" aria-hidden />
          </div>
        )}
      </AnimatePresence>

      {/* Photo progress bars */}
      {totalImages > 1 && (
        <div className="absolute inset-x-3 top-3 z-20 flex gap-1.5">
          {images.map((_, idx) => (
            <span
              key={idx}
              className={`h-1 flex-1 rounded-full transition-colors ${
                idx === currentImageIndex ? "bg-white" : "bg-white/35"
              }`}
            />
          ))}
        </div>
      )}

      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

      {/* Info */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-5">
        <h2 className="text-[28px] font-extrabold leading-tight text-white">
          {profile.name}
          {profile.age ? <span className="font-medium text-white/80">, {profile.age}</span> : null}
        </h2>
        {bio && <p className="mt-1 line-clamp-2 text-sm text-white/75">{bio}</p>}
        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {chips.map((chip, i) => (
              <span
                key={`${chip}-${i}`}
                className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md"
              >
                {chip}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
