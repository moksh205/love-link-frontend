import { useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import { ArrowLeft, Dices, EyeOff, Heart, Lock, MessageCircle, Shuffle, UserRoundPlus } from "lucide-react";
import samples from "../data/profiles.json";
import { IconButton, PrimaryButton, Screen } from "../components/ui";
import BlurText from "../components/bits/BlurText";
import AnimatedContent from "../components/bits/AnimatedContent";
import ClickSpark from "../components/bits/ClickSpark";

const FEATURES = [
  { icon: MessageCircle, title: "Chat freely", text: "Start chatting the moment you match." },
  { icon: EyeOff, title: "Anonymous chat", text: "Talk without revealing who you are. Great for shy JIITians!" },
  { icon: Lock, title: "Private & safe", text: "Only verified JIIT emails can join." },
  { icon: Shuffle, title: "Smart matching", text: "Matched by year, branch and interests." },
];

const STEPS = [
  { icon: UserRoundPlus, title: "Sign up", text: "Use your JIIT email and set up your profile in 2 minutes." },
  { icon: Heart, title: "Swipe", text: "Like who you vibe with. Swipe up to super like." },
  { icon: Dices, title: "Match & chat", text: "When it's mutual, start talking. Or try a random match!" },
];

export default function FeaturesPage() {
  const navigate = useNavigate();

  return (
    <MotionConfig reducedMotion="user">
      <Screen>
        <header className="sticky top-0 z-10 -mx-5 flex items-center justify-between bg-black/20 px-5 py-2 backdrop-blur-md">
          <IconButton label="Back" onClick={() => navigate("/")}>
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </IconButton>
          <button
            onClick={() => navigate("/auth")}
            className="focus-ring rounded-full px-4 py-2.5 text-sm font-semibold text-white/80 hover:text-white cursor-pointer"
          >
            Log in
          </button>
        </header>

        <section className="pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-pink-300">Discover JIITians</p>
          <BlurText as="h1" text="Why Love-Link?" highlightFrom={1} className="mt-1 block font-display text-[36px] italic leading-tight" />

          {/* Sample faces row */}
          <div className="mt-5 flex items-center">
            <div className="flex -space-x-3">
              {samples.slice(0, 5).map((p) => (
                <img key={p.id} src={p.images?.[0]} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-ink" />
              ))}
            </div>
            <p className="ml-3 text-sm text-white/60">JIITians are already here</p>
          </div>
        </section>

        <section className="mt-8 grid grid-cols-2 gap-3">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="rounded-3xl border border-line bg-surface p-4"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/15">
                <Icon className="h-5 w-5 text-pink-300" aria-hidden />
              </span>
              <p className="mt-3 font-semibold">{title}</p>
              <p className="mt-1 text-[13px] leading-snug text-white/55">{text}</p>
            </motion.div>
          ))}
        </section>

        <AnimatedContent className="mt-10">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white/45">How it works</h2>
          <ol className="mt-4 space-y-0">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative flex gap-4 pb-6 last:pb-0">
                {i < STEPS.length - 1 && <span aria-hidden className="absolute left-[21px] top-12 bottom-1 w-px bg-line" />}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="pt-1">
                  <p className="font-semibold">
                    {i + 1}. {title}
                  </p>
                  <p className="text-sm text-white/55">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </AnimatedContent>

        {/* Sticky CTA */}
        <div className="sticky bottom-0 -mx-5 mt-10 bg-black/20 px-5 pt-4 pb-3 backdrop-blur-md">
          <ClickSpark sparkColor="#f0abfc">
            <PrimaryButton className="w-full py-4 text-base" onClick={() => navigate("/auth?mode=signup")}>
              Get started
            </PrimaryButton>
          </ClickSpark>
        </div>
      </Screen>
    </MotionConfig>
  );
}
