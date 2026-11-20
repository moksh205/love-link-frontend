import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MoreHorizontal, X } from "lucide-react";
import SafetySheet from "./SafetySheet";

export default function ProfileModal({ profile, onClose, canUnmatch = false, onMessage }) {
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!profile) return null;

  const images = profile.images && profile.images.length > 0 ? profile.images : ["/default-profile.png"];

  const handleImageClick = (e) => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - bounds.left;
    setCurrentImageIndex((prev) =>
      clickX < bounds.width / 2 ? (prev === 0 ? images.length - 1 : prev - 1) : (prev + 1) % images.length
    );
  };

  const interests = Array.isArray(profile?.interests) ? profile.interests : [];
  const tags = [
    ...interests,
    profile?.communicationStyle,
    profile?.loveLanguage,
    profile?.intellectualTurnOn,
    profile?.weekendVibe,
  ].filter(Boolean);
  const bio = profile.bio || profile.about;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm font-app"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-label={profile?.name || "Profile"}
        initial={{ scale: 0.94, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="relative h-[72vh] w-full max-w-sm overflow-hidden rounded-[28px] bg-surface shadow-2xl ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={images[currentImageIndex]}
          alt={profile?.name || "Profile"}
          onClick={handleImageClick}
          className="absolute inset-0 h-full w-full cursor-pointer object-cover"
          onError={(e) => {
            e.currentTarget.src = "/default-profile.png";
          }}
        />

        {images.length > 1 && (
          <div className="absolute inset-x-3 top-3 z-20 flex gap-1.5">
            {images.map((_, i) => (
              <span key={i} className={`h-1 flex-1 rounded-full ${i === currentImageIndex ? "bg-white" : "bg-white/35"}`} />
            ))}
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-white">
          <h2 className="text-2xl font-extrabold">
            {profile?.name || "Unknown"}
            {profile?.age ? <span className="font-medium text-white/80">, {profile.age}</span> : null}
          </h2>
          {bio && <p className="mt-1 line-clamp-3 text-sm text-white/75">{bio}</p>}
          {tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tags.map((tag, i) => (
                <span key={i} className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium backdrop-blur-md">
                  {tag}
                </span>
              ))}
            </div>
          )}
          {onMessage && (
            <button
              onClick={onMessage}
              className="focus-ring mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-[15px] font-bold text-[#2a0f3d] active:scale-[0.98] cursor-pointer"
            >
              💬 Message
            </button>
          )}
        </div>

        <button
          onClick={onClose}
          aria-label="Close"
          className="focus-ring absolute right-3 top-6 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md hover:bg-black/70 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        {/* Report / block / unmatch */}
        {profile?.id != null && (
          <button
            onClick={() => setSafetyOpen(true)}
            aria-label={`More options for ${profile?.name || "this person"}`}
            className="focus-ring absolute left-3 top-6 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md hover:bg-black/70 cursor-pointer"
          >
            <MoreHorizontal className="h-5 w-5" aria-hidden />
          </button>
        )}
      </motion.div>

      <div onClick={(e) => e.stopPropagation()}>
        <SafetySheet
          user={profile}
          open={safetyOpen}
          canUnmatch={canUnmatch}
          onClose={() => setSafetyOpen(false)}
          onDone={() => onClose?.()}
        />
      </div>
    </motion.div>
  );
}
