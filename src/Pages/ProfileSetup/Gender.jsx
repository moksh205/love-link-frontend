import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Check } from "lucide-react";
import StepLayout from "./StepLayout";

const genderOptions = [
  { value: "Male", symbol: "♂" },
  { value: "Female", symbol: "♀" },
];

export default function Gender({ next, back }) {
  const [gender, setGender] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("profile_gender");
    const match = genderOptions.find((g) => g.value.toLowerCase() === saved?.toLowerCase());
    if (match) setGender(match.value);
  }, []);

  const handleContinue = () => {
    if (!gender) return;
    localStorage.setItem("profile_gender", gender.toLowerCase());
    next();
  };

  return (
    <StepLayout
      back={back}
      eyebrow="About you"
      title="I am a…"
      subtitle="We use this to show you the right people."
      onContinue={handleContinue}
      disabled={!gender}
    >
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Gender">
        {genderOptions.map(({ value, symbol }) => {
          const active = gender === value;
          return (
            <motion.button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              whileTap={{ scale: 0.97 }}
              onClick={() => setGender(value)}
              className={`focus-ring relative flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl border-2 transition-colors cursor-pointer ${
                active ? "border-pink-400 bg-pink-500/10" : "border-line bg-surface hover:bg-surface-2"
              }`}
            >
              {active && (
                <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500">
                  <Check className="h-4 w-4" aria-hidden />
                </span>
              )}
              <span className={`text-5xl ${active ? "text-pink-300" : "text-white/40"}`} aria-hidden>
                {symbol}
              </span>
              <span className="text-lg font-semibold">{value}</span>
            </motion.button>
          );
        })}
      </div>

      <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-3.5 text-sm text-amber-100">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
        Once you select your gender, it can't be changed later.
      </p>
    </StepLayout>
  );
}
