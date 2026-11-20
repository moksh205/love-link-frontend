// React Bits–style "Blur Text": words fade in from a blur, one after another.
import { motion } from "framer-motion";

export default function BlurText({
  text = "",
  as: Tag = "span",
  className = "",
  wordClassName = "", // e.g. "gradient-text" to colour each word
  delay = 0.08, // seconds between words
  startDelay = 0,
  direction = "top", // "top" | "bottom"
  highlightFrom = Infinity, // words from this index on get highlightClassName
  highlightClassName = "gradient-text pr-1",
}) {
  const words = text.split(" ");
  const y = direction === "top" ? -14 : 14;
  const MotionTag = motion[Tag] || motion.span;

  // Plays on mount (titles are always on screen when they appear)
  return (
    <MotionTag className={className} initial="hidden" animate="show" aria-label={text}>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          aria-hidden
          className={`inline-block will-change-[filter,transform,opacity] ${wordClassName} ${
            i >= highlightFrom ? highlightClassName : ""
          }`}
          variants={{
            hidden: { opacity: 0, filter: "blur(10px)", y },
            show: {
              opacity: 1,
              filter: "blur(0px)",
              y: 0,
              transition: { duration: 0.45, ease: "easeOut", delay: startDelay + i * delay },
            },
          }}
        >
          {word}
          {i < words.length - 1 && " "}
        </motion.span>
      ))}
    </MotionTag>
  );
}
