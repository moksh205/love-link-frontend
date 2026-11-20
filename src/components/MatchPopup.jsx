import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Confetti from "react-confetti";
import { MessageCircle, UserRound } from "lucide-react";
import { fetchProfile } from "../utils/axios";
import { photoSrc, PrimaryButton } from "./ui";
import GradientText from "./bits/GradientText";

export default function MatchPopup({ visible, user, onClose }) {
  const navigate = useNavigate();
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [me, setMe] = useState(null);

  useEffect(() => {
    fetchProfile().then((p) => p && setMe(p)).catch(() => {});
    const updateSize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 6000); // auto-close
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  const myPhoto = photoSrc(me?.photos?.[0]);
  const theirPhoto = photoSrc(user?.images?.[0]);

  const Photo = ({ src, alt, tilt }) =>
    src ? (
      <img
        src={src}
        alt={alt}
        className={`h-32 w-24 rounded-2xl object-cover shadow-xl ring-4 ring-surface ${tilt}`}
      />
    ) : (
      <div className={`flex h-32 w-24 items-center justify-center rounded-2xl bg-surface-2 ring-4 ring-surface ${tilt}`}>
        <UserRound className="h-8 w-8 text-white/30" aria-hidden />
      </div>
    );

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={250} />

          <motion.div
            role="dialog"
            aria-label="It's a match"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm overflow-hidden rounded-[32px] border border-line bg-surface p-7 text-center font-app"
            initial={{ scale: 0.8, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
          >
            <div aria-hidden className="absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-pink-500/30 blur-3xl" />
            <h2 className="relative font-display text-[44px] italic leading-tight">
              <GradientText>It&apos;s a match!</GradientText>
            </h2>
            <p className="relative mt-2 text-sm text-white/60">You and {user?.name} liked each other.</p>

            <div className="relative mt-6 flex justify-center">
              <Photo src={myPhoto} alt="You" tilt="-rotate-6 translate-x-2" />
              <Photo src={theirPhoto} alt={user?.name} tilt="rotate-6 -translate-x-2" />
            </div>

            <PrimaryButton
              className="relative mt-7 w-full"
              onClick={() => {
                onClose();
                navigate(`/chat?user=${user?.id}`);
              }}
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> Send a message
            </PrimaryButton>
            <button
              onClick={onClose}
              className="focus-ring relative mt-3 w-full rounded-full py-2.5 text-sm font-medium text-white/60 hover:text-white cursor-pointer"
            >
              Keep swiping
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
