// React Bits–style "Animated Content": slides + fades children in when scrolled into view.
import { motion } from "framer-motion";

export default function AnimatedContent({
  children,
  className = "",
  distance = 32,
  direction = "vertical", // "vertical" | "horizontal"
  reverse = false,
  delay = 0,
  scale = 1,
  once = true,
}) {
  const offset = reverse ? -distance : distance;
  const from = direction === "horizontal" ? { x: offset } : { y: offset };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale, ...from }}
      whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      viewport={{ once, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 140, damping: 20, delay }}
    >
      {children}
    </motion.div>
  );
}
