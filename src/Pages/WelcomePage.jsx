import { Link, useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import { Heart, MessageCircle, Sparkles } from "lucide-react";
import moksh from "../assets/moksh.jpeg";
import neha from "../assets/neha.jpeg";
import k from "../assets/k.jpg";
import { PrimaryButton, Screen } from "../components/ui";
import { Brand } from "../components/BottomNavBar";
import BlurText from "../components/bits/BlurText";
import ClickSpark from "../components/bits/ClickSpark";

// Hero collage photos from src/assets (pos = which part of the photo to show)
const collage = [
  { src: moksh, pos: "center 40%" },
  { src: neha, pos: "center 42%" },
  { src: k, pos: "center 28%" },
];
const tilts = ["-rotate-[8deg] -translate-x-16", "z-10 scale-110", "rotate-[8deg] translate-x-16"];

export default function WelcomePage() {
  const navigate = useNavigate();

  return (
    <MotionConfig reducedMotion="user">
      <Screen>
        <header className="flex items-center justify-between py-2">
          <Brand />
          <Link
            to="/auth"
            className="focus-ring rounded-full px-4 py-2.5 text-sm font-semibold text-white/80 hover:text-white"
          >
            Log in
          </Link>
        </header>

        {/* Photo collage */}
        <div className="relative mt-8 flex h-72 items-center justify-center">
          {collage.map(({ src, pos }, i) => (
            <motion.div
              key={src}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.12, type: "spring", stiffness: 200, damping: 20 }}
              className={`absolute ${tilts[i]}`}
            >
              <img
                src={src}
                alt=""
                style={{ objectPosition: pos }}
                className="h-56 w-40 rounded-[28px] object-cover shadow-2xl shadow-black/40 ring-2 ring-white/40"
              />
            </motion.div>
          ))}
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6, type: "spring" }}
            className="absolute -bottom-2 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 shadow-xl shadow-pink-500/40"
          >
            <Heart className="h-7 w-7 text-white" fill="currentColor" aria-hidden />
          </motion.span>
        </div>

        {/* Copy */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-12 text-center"
        >
          <BlurText
            as="h1"
            text="Find your person on campus"
            startDelay={0.4}
            highlightFrom={3}
            className="block font-display text-[40px] italic leading-[1.1] drop-shadow-lg"
          />
          <p className="mx-auto mt-3 max-w-xs text-[15px] leading-relaxed text-white/80">
            A private dating app just for JIIT students. Discover, match and chat.
          </p>
        </motion.div>

        <ul className="mt-6 flex flex-wrap justify-center gap-2 text-xs font-medium text-white">
          {[
            { icon: Sparkles, text: "JIIT only" },
            { icon: Heart, text: "Swipe & match" },
            { icon: MessageCircle, text: "Chat freely" },
          ].map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
              <Icon className="h-3.5 w-3.5 text-pink-200" aria-hidden />
              {text}
            </li>
          ))}
        </ul>

        {/* Actions (bottom, thumb zone) */}
        <div className="mt-auto space-y-2 pt-10">
          <ClickSpark sparkColor="#f0abfc">
            <PrimaryButton className="w-full py-4 text-base" onClick={() => navigate("/auth?mode=signup")}>
              Create account
            </PrimaryButton>
          </ClickSpark>
          <button
            onClick={() => navigate("/features")}
            className="focus-ring w-full rounded-full border border-white/25 bg-white/10 py-4 text-base font-semibold text-white backdrop-blur-md hover:bg-white/15 cursor-pointer"
          >
            How it works
          </button>
        </div>
      </Screen>
    </MotionConfig>
  );
}
