import { createContext, useContext } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { IconButton, PrimaryButton, Screen } from "../../components/ui";
import BlurText from "../../components/bits/BlurText";
import { isDemo } from "../../utils/demo";

export const SetupContext = createContext({ index: 0, total: 1 });

// Shared phone layout for every profile-setup step:
// back button + progress on top, content in the middle, big button at the bottom (thumb zone)
export default function StepLayout({
  back,
  eyebrow,
  title,
  subtitle,
  children,
  onContinue,
  continueLabel = "Continue",
  disabled = false,
  footerExtra,
}) {
  const { index, total } = useContext(SetupContext);

  return (
    <Screen>
      <header className="sticky top-0 z-10 -mx-5 flex items-center gap-3 bg-black/20 px-5 py-2 backdrop-blur-md">
        {back ? (
          <IconButton label="Back" onClick={back}>
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </IconButton>
        ) : (
          <span className="h-11 w-11" />
        )}
        <div className="flex flex-1 gap-1.5" aria-label={`Step ${index + 1} of ${total}`}>
          {Array.from({ length: total }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                i <= index ? "bg-gradient-to-r from-pink-500 to-violet-500" : "bg-white/10"
              }`}
            />
          ))}
        </div>
        <span className="w-11 text-right text-xs font-medium text-white/60">
          {index + 1}/{total}
        </span>
        {isDemo() && (
          <span className="rounded-full border border-amber-300/30 bg-amber-300/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-200">
            Demo
          </span>
        )}
      </header>

      <motion.main
        key={title}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="flex-1 pb-36 pt-6"
      >
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-pink-300">{eyebrow}</p>}
        <BlurText as="h1" text={title} className="mt-1 block font-display text-[34px] italic leading-tight" />
        {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-white/60">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </motion.main>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-black/25 backdrop-blur-md px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-md">
          <PrimaryButton className="w-full py-4 text-base" onClick={onContinue} disabled={disabled}>
            {continueLabel}
          </PrimaryButton>
          {footerExtra}
        </div>
      </div>
    </Screen>
  );
}
