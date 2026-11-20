import { useNavigate } from "react-router-dom";
import { HeartCrack } from "lucide-react";
import { PrimaryButton, Screen } from "./ui";

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <Screen className="items-center justify-center text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-pink-500/15">
        <HeartCrack className="h-8 w-8 text-pink-400" aria-hidden />
      </span>
      <p className="mt-6 text-sm font-semibold text-pink-300">404</p>
      <h1 className="mt-1 font-display text-[34px] italic leading-tight">Page not found</h1>
      <p className="mt-2 max-w-xs text-[15px] text-white/60">This page doesn't exist — but your match might.</p>
      <PrimaryButton className="mt-8 px-8 py-4" onClick={() => navigate("/")}>
        Go home
      </PrimaryButton>
    </Screen>
  );
};

export default NotFound;
