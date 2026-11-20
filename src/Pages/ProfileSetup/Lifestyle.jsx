// Lifestyle step
import { useEffect, useState } from "react";
import StepLayout from "./StepLayout";
import { QuestionCard } from "../../components/ui";
import { LIFESTYLE_QUESTIONS } from "../../data/profileOptions";

export default function Lifestyle({ next, back }) {
  const [answers, setAnswers] = useState({});
  const [firstName] = useState(() => localStorage.getItem("profile_name") || "");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("profile_lifestyle") || "null");
      if (saved && typeof saved === "object") setAnswers(saved);
    } catch {
      // ignore bad saved data
    }
  }, []);

  const done = LIFESTYLE_QUESTIONS.filter((q) => answers[q.key]).length;
  const isFormComplete = done === LIFESTYLE_QUESTIONS.length;

  const handleSubmit = () => {
    if (!isFormComplete) return;
    localStorage.setItem("profile_lifestyle", JSON.stringify(answers));
    next();
  };

  return (
    <StepLayout
      back={back}
      eyebrow="Lifestyle"
      title={firstName ? `Your vibe, ${firstName}?` : "Your vibe?"}
      subtitle="Pick one answer for each. These help us match you better."
      onContinue={handleSubmit}
      disabled={!isFormComplete}
      continueLabel={isFormComplete ? "Continue" : `Answer all (${done}/${LIFESTYLE_QUESTIONS.length})`}
    >
      <div className="space-y-4">
        {LIFESTYLE_QUESTIONS.map((q, i) => (
          <QuestionCard
            key={q.key}
            number={i + 1}
            label={q.label}
            options={q.options}
            cols={q.cols}
            value={answers[q.key]}
            onChange={(val) => setAnswers((prev) => ({ ...prev, [q.key]: val }))}
          />
        ))}
      </div>
    </StepLayout>
  );
}
