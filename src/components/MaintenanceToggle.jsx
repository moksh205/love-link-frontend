import { useEffect, useState } from "react";
import { Wrench } from "lucide-react";
import { checkMaintenance, setMaintenance } from "../api/admin";

export default function MaintenanceToggle() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkMaintenance()
      .then(setEnabled)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggle = async () => {
    try {
      await setMaintenance(!enabled);
      setEnabled(!enabled);
    } catch {
      // handled by axios interceptor
    }
  };

  if (loading) return null;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-300/15">
        <Wrench className="h-5 w-5 text-amber-300" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Maintenance mode</p>
        <p className="text-xs text-white/50">{enabled ? "Users see the maintenance screen" : "App is live for everyone"}</p>
      </div>
      <button
        role="switch"
        aria-checked={enabled}
        aria-label="Maintenance mode"
        onClick={toggle}
        className={`focus-ring relative h-8 w-14 shrink-0 rounded-full transition-colors cursor-pointer ${
          enabled ? "bg-gradient-to-r from-pink-500 to-violet-500" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${
            enabled ? "translate-x-6" : ""
          }`}
        />
      </button>
    </div>
  );
}
