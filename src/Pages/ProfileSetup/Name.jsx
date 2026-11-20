import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import StepLayout from "./StepLayout";
import TypingText from "../../components/TypingText";
import { Field } from "../../components/ui";

export default function Name({ next, back }) {
  const [name, setName] = useState("");

  useEffect(() => {
    const savedName = localStorage.getItem("profile_name");
    const signupName = localStorage.getItem("signup_name");
    if (savedName) setName(savedName);
    else if (signupName) setName(signupName);
  }, []);

  const handleNext = () => {
    const trimmed = name.trim();
    if (!trimmed || /[@!#$%^&*0-9]+$/.test(trimmed)) {
      toast.error("Enter a valid name. No numbers or special characters at the end.", { toastId: "auth-toast" });
      return;
    }
    localStorage.setItem("profile_name", trimmed);
    next();
  };

  return (
    <StepLayout
      back={back}
      eyebrow="About you"
      title="What's your name?"
      subtitle="This is how you'll appear on Love-Link."
      onContinue={handleNext}
      disabled={!name.trim()}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleNext();
        }}
      >
        <Field
          id="name"
          label="First name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoComplete="given-name"
          autoFocus
          maxLength={30}
        />
      </form>
      <p className="mt-6 text-center text-sm text-white/45">
        Be a <span className="font-semibold text-pink-300"><TypingText /></span>
      </p>
    </StepLayout>
  );
}
