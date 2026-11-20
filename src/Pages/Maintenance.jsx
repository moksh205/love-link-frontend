import { Wrench } from "lucide-react";
import { Screen } from "../components/ui";

export default function Maintenance() {
  return (
    <div className="fixed inset-0 z-50">
      <Screen className="items-center justify-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-300/15">
          <Wrench className="h-8 w-8 text-amber-300" aria-hidden />
        </span>
        <h1 className="mt-6 font-display text-[34px] italic leading-tight">We'll be right back</h1>
        <p className="mt-2 max-w-xs text-[15px] text-white/60">
          We're doing some maintenance. Please check back shortly.
        </p>
        <p className="mt-6 text-sm text-white/40">Thanks for your patience 💖</p>
      </Screen>
    </div>
  );
}
