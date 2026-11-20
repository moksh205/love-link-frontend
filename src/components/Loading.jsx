import { motion } from "framer-motion";
import { Heart } from "lucide-react";

export default function Loading({ label = "Loading" }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex min-h-[50vh] w-full flex-col items-center justify-center gap-4"
    >
      <div className="relative flex h-20 w-20 items-center justify-center">
        <motion.span
          className="absolute inset-0 rounded-full bg-pink-500/30"
          animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.div
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-violet-500 shadow-lg shadow-pink-500/40"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
        >
          <Heart className="h-7 w-7 text-white" fill="currentColor" aria-hidden />
        </motion.div>
      </div>
      <p className="text-sm text-white/50">{label}…</p>
    </div>
  );
}
