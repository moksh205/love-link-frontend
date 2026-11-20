import { motion } from "framer-motion";
import { BadgeCheck, Ban, HeartHandshake, ShieldAlert } from "lucide-react";
import StepLayout from "./StepLayout";

const RULES = [
  { icon: HeartHandshake, title: "Be respectful", text: "Treat everyone the way you'd want to be treated." },
  { icon: Ban, title: "No spam or inappropriate content", text: "Keep photos and messages clean." },
  { icon: BadgeCheck, title: "Use your official JIIT ID", text: "Only real students, no fake profiles." },
  { icon: ShieldAlert, title: "Breaking rules = removal", text: "Profiles that violate these get banned." },
];

export default function Rules({ next, back }) {
  const handleAgree = () => {
    localStorage.setItem("profile_rules_agreed", "true");
    next();
  };

  return (
    <StepLayout
      back={back}
      eyebrow="Before you start"
      title="Community rules"
      subtitle="Love-Link is a safe space for JIITians. Please agree to keep it that way."
      onContinue={handleAgree}
      continueLabel="I agree"
    >
      <ul className="space-y-3">
        {RULES.map(({ icon: Icon, title, text }, i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex gap-4 rounded-2xl border border-line bg-surface p-4"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-500/15">
              <Icon className="h-5 w-5 text-pink-300" aria-hidden />
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-white/55">{text}</p>
            </div>
          </motion.li>
        ))}
      </ul>
    </StepLayout>
  );
}
