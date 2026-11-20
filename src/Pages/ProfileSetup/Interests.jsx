// Personality step
import { useState, useEffect } from "react";
import StepLayout from "./StepLayout";
import { QuestionCard } from "../../components/ui";
import { PERSONALITY_QUESTIONS } from "../../data/profileOptions";

// Saved under these names in localStorage (Photos.jsx reads them when finishing setup)
const STORAGE_KEY = {
  communicationStyle: "communication",
  loveLanguage: "loveLanguage",
  intellectualTurnOn: "intellectual",
  weekendVibe: "weekend",
};

export default function Interests({ next, back }) {
  const [selected, setSelected] = useState({ communication: "", loveLanguage: "", intellectual: "", weekend: "" });

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("profile_interests") || "null");
      if (parsed && typeof parsed === "object") setSelected((prev) => ({ ...prev, ...parsed }));
    } catch {
      // ignore bad saved data
    }
  }, []);

  const done = PERSONALITY_QUESTIONS.filter((q) => selected[STORAGE_KEY[q.key]]).length;
  const allSelected = done === PERSONALITY_QUESTIONS.length;

  const handleNext = () => {
    if (!allSelected) return;
    localStorage.setItem("profile_interests", JSON.stringify(selected));
    next();
  };

  return (
    <StepLayout
      back={back}
      eyebrow="Personality"
      title="What makes you, you?"
      subtitle="Pick one answer for each. Be real — authenticity attracts authenticity."
      onContinue={handleNext}
      disabled={!allSelected}
      continueLabel={allSelected ? "Continue" : `Answer all (${done}/${PERSONALITY_QUESTIONS.length})`}
    >
      <div className="space-y-4">
        {PERSONALITY_QUESTIONS.map((q, i) => (
          <QuestionCard
            key={q.key}
            number={i + 1}
            label={q.label}
            options={q.options}
            cols={q.cols}
            value={selected[STORAGE_KEY[q.key]]}
            onChange={(val) => setSelected((prev) => ({ ...prev, [STORAGE_KEY[q.key]]: val }))}
          />
        ))}
      </div>
    </StepLayout>
  );
}
