import { Ban } from "lucide-react";
import { Screen } from "../components/ui";

export default function Banned() {
  return (
    <Screen className="items-center justify-center text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-pink-500/15">
        <Ban className="h-8 w-8 text-pink-400" aria-hidden />
      </span>
      <h1 className="mt-6 font-display text-[34px] italic leading-tight">Access denied</h1>
      <p className="mt-2 max-w-xs text-[15px] text-white/60">
        Your account has been <span className="font-semibold text-pink-300">banned</span> for breaking the community
        rules. Please contact support if you think this is a mistake.
      </p>
    </Screen>
  );
}
