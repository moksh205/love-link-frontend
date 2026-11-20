import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { EyeOff, Megaphone, MessageSquareHeart, Pencil, Sparkles, UserRound } from "lucide-react";
import axiosInstance, { getUser } from "../utils/axios";
import EditProfileModal from "./EditProfileModal";
import Loading from "../components/Loading";
import { photoSrc } from "../components/ui";

const UPCOMING = [
  { icon: MessageSquareHeart, title: "Secret Crush", text: "Tell them anonymously" },
  { icon: EyeOff, title: "Anonymous Texting", text: "Chat without names" },
  { icon: Megaphone, title: "JIIT Confession Board", text: "Share it with campus" },
];

export default function Profile() {
  const [userProfile, setUserProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const userId = getUser();

  const fetchProfile = async () => {
    if (!userId) return;
    try {
      const response = await axiosInstance.get(`/user-profiles/${userId}`);
      const profileData = response.data;
      if (typeof profileData.interests === "string") {
        try {
          profileData.interests = JSON.parse(profileData.interests);
        } catch {
          profileData.interests = [];
        }
      }
      setUserProfile(profileData);
    } catch {
      // handled by axios interceptor
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  if (!userProfile) return <Loading label="Loading profile" />;

  const photos = (userProfile.photos || []).map(photoSrc).filter(Boolean);
  const interests = Array.isArray(userProfile.interests) ? userProfile.interests : [];
  const details = [
    userProfile.zodiacSign,
    userProfile.branch,
    userProfile.relationshipGoal,
    userProfile.loveLanguage,
    userProfile.weekendVibe,
  ].filter(Boolean);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr] lg:items-start">
      {/* Photo card */}
      <div className="relative overflow-hidden rounded-[32px] border border-line bg-surface">
        <div className="relative aspect-[4/5]">
          {photos[photoIndex] ? (
            <img src={photos[photoIndex]} alt={userProfile.name || "Profile"} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-surface-2">
              <UserRound className="h-20 w-20 text-white/20" aria-hidden />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />

          {photos.length > 1 && (
            <div className="absolute inset-x-3 top-3 flex gap-1.5">
              {photos.map((_, i) => (
                <button
                  key={i}
                  aria-label={`Photo ${i + 1}`}
                  onClick={() => setPhotoIndex(i)}
                  className={`h-1 flex-1 rounded-full cursor-pointer ${i === photoIndex ? "bg-white" : "bg-white/35"}`}
                />
              ))}
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 p-5">
            <h2 className="text-3xl font-extrabold">
              {userProfile.name}
              {userProfile.age ? <span className="font-medium text-white/80">, {userProfile.age}</span> : null}
            </h2>
            {details.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {details.map((d) => (
                  <span key={d} className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium backdrop-blur-md">
                    {d}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 p-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsEditing(true)}
            className="focus-ring flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 py-3 text-sm font-semibold text-white hover:brightness-110 cursor-pointer"
          >
            <Pencil className="h-4 w-4" aria-hidden /> Edit profile
          </motion.button>
          <a
            href="https://forms.gle/oTTDef1pZKT8Azgu9"
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring flex items-center justify-center rounded-2xl border border-line bg-white/[0.04] px-4 text-sm font-semibold text-white/80 hover:bg-white/[0.08]"
          >
            Feedback
          </a>
        </div>
      </div>

      <div className="space-y-6">
        {/* About */}
        <section className="rounded-3xl border border-line bg-surface p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45">About me</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-white/85">
            {userProfile.about || "You haven't written anything yet. Tap Edit profile to add a bio."}
          </p>
          {interests.length > 0 && (
            <>
              <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-white/45">Interests</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {interests.map((tag) => (
                  <span key={tag} className="rounded-full bg-pink-500/15 px-3 py-1 text-sm font-medium text-pink-200">
                    {tag}
                  </span>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Upcoming */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/45">
            <Sparkles className="h-4 w-4 text-amber-300" aria-hidden /> Coming soon
          </h3>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {UPCOMING.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
                  <Icon className="h-5 w-5 text-pink-300" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-white/50">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {isEditing && (
        <EditProfileModal
          profile={userProfile}
          onClose={() => setIsEditing(false)}
          onSave={() => {
            fetchProfile();
            setIsEditing(false);
          }}
        />
      )}
    </div>
  );
}
