import { motion } from "framer-motion";
import { FaHeart } from "react-icons/fa";

export default function Loading() {
  const hearts = Array.from({ length: 6 });

  return (
    <div className="flex justify-center items-center h-screen bg-transparent">
      <div className="relative flex items-center justify-center">
        {hearts.map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{ y: 0, opacity: 0 }}
            animate={{
              y: [0, -40, -80],
              opacity: [0, 1, 0],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut",
            }}
          >
            <FaHeart className="text-pink-500 text-2xl" />
          </motion.div>
        ))}

        {/* Central pulsing heart */}
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <FaHeart className="text-red-500 text-5xl drop-shadow-lg" />
        </motion.div>
      </div>
    </div>
  );
}
