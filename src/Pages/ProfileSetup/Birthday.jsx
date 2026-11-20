import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Minus, Plus } from "lucide-react";
import StepLayout from "./StepLayout";
import { IconButton } from "../../components/ui";

export default function AgeInput({ next, back }) {
  const [age, setAge] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("profile_age");
    if (saved) setAge(saved);
  }, []);

  const handleNext = () => {
    const parsedAge = parseInt(age, 10);
    if (isNaN(parsedAge) || parsedAge <= 0) return toast.error("Please enter a valid age.");
    if (parsedAge < 18) return toast.error("You must be at least 18 years old.");
    if (parsedAge > 120) return toast.error("Please enter a realistic age.");
    localStorage.setItem("profile_age", String(parsedAge));
    next();
  };

  const step = (d) => {
    const n = parseInt(age, 10);
    setAge(String(Math.min(120, Math.max(18, (isNaN(n) ? 18 : n) + d))));
  };

  return (
    <StepLayout
      back={back}
      eyebrow="About you"
      title="How old are you?"
      subtitle="Age is just a number… but Love-Link is 18+ only."
      onContinue={handleNext}
      disabled={!age}
    >
      <div className="flex items-center justify-center gap-5 rounded-3xl border border-line bg-surface px-4 py-8">
        <IconButton label="Decrease age" onClick={() => step(-1)} className="h-14 w-14">
          <Minus className="h-6 w-6" aria-hidden />
        </IconButton>
        <label htmlFor="age" className="sr-only">
          Age
        </label>
        <input
          id="age"
          type="number"
          inputMode="numeric"
          min="18"
          max="120"
          value={age}
          onChange={(e) => setAge(e.target.value.slice(0, 3))}
          onKeyDown={(e) => e.key === "Enter" && handleNext()}
          placeholder="18"
          className="no-spin w-28 bg-transparent text-center text-6xl font-extrabold text-white placeholder:text-white/20 outline-none"
        />
        <IconButton label="Increase age" onClick={() => step(1)} className="h-14 w-14">
          <Plus className="h-6 w-6" aria-hidden />
        </IconButton>
      </div>
      <p className="mt-3 text-center text-sm text-white/45">Shown on your profile next to your name.</p>
    </StepLayout>
  );
}
