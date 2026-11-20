// Shared building blocks for the logged-in app design.
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Check, UserRound } from "lucide-react";

// Segmented tabs with a sliding active pill
export function Tabs({ tabs, active, onChange, id = "tabs" }) {
  return (
    <div
      role="tablist"
      className="flex gap-1 overflow-x-auto no-scrollbar rounded-2xl bg-surface p-1 border border-line"
    >
      {tabs.map((tab, i) => {
        const isActive = i === active;
        return (
          <button
            key={tab.label}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(i)}
            className={`focus-ring relative flex-1 min-w-fit whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
              isActive ? "text-white" : "text-white/55 hover:text-white/85"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`${id}-pill`}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-pink-500 to-violet-500"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative flex items-center justify-center gap-1.5">
              {tab.label}
              {tab.count != null && (
                <span
                  className={`rounded-full px-1.5 text-[11px] leading-5 ${
                    isActive ? "bg-white/25" : "bg-white/10"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Photo card for a person (likes, matches, random)
export function PersonCard({ name, age, image, tag, onClick, children, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
      className="group overflow-hidden rounded-3xl bg-surface border border-line"
    >
      <button
        type="button"
        onClick={onClick}
        className="focus-ring relative block w-full aspect-[3/4] overflow-hidden cursor-pointer"
      >
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-2">
            <UserRound className="h-12 w-12 text-white/25" aria-hidden />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        {tag && (
          <span className="absolute top-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            {tag}
          </span>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
          <p className="truncate text-base font-bold text-white">
            {name}
            {age ? <span className="font-medium text-white/75">, {age}</span> : null}
          </p>
        </div>
      </button>
      {children && <div className="p-2.5">{children}</div>}
    </motion.div>
  );
}

export function CardGrid({ children }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{children}</div>;
}

// Friendly empty / info state
export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/12 bg-surface/60 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-500/15">
          <Icon className="h-7 w-7 text-pink-400" aria-hidden />
        </div>
      )}
      <p className="text-base font-semibold text-white">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-white/55">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PrimaryButton({ children, className = "", ...props }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      className={`focus-ring inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition hover:brightness-110 disabled:opacity-50 cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

// Modal shown when a user hasn't set their gender yet
export function GenderPrompt({ feature = "browsing" }) {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm rounded-3xl border border-line bg-surface p-7 text-center"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-500/15">
          <UserRound className="h-7 w-7 text-pink-400" aria-hidden />
        </div>
        <h2 className="text-xl font-bold text-white">Finish your profile</h2>
        <p className="mt-2 text-sm text-white/60">
          Set your gender in your profile before {feature}.
        </p>
        <PrimaryButton className="mt-6 w-full" onClick={() => navigate("/profile")}>
          Go to Profile
        </PrimaryButton>
      </motion.div>
    </div>
  );
}

// Soft rose/orange background glow
export function Glows() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-pink-600/20 blur-[120px]" />
      <div className="absolute -bottom-48 -right-24 h-[30rem] w-[30rem] rounded-full bg-violet-500/10 blur-[130px]" />
    </div>
  );
}

// Full-screen, phone-first page wrapper for pages outside the app shell
export function Screen({ children, className = "", wide = false }) {
  return (
    <div className="fixed inset-0 overflow-y-auto font-app text-white antialiased">
      <div
        className={`relative mx-auto flex min-h-full w-full flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] ${
          wide ? "max-w-5xl" : "max-w-md"
        } ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

// Big rounded icon button (44px+ touch target)
export function IconButton({ label, children, className = "", ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white hover:bg-white/[0.1] transition-colors cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// Labeled text input
export function Field({ label, id, hint, right, className = "", ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-white/70">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`w-full rounded-2xl border border-line bg-white/[0.04] px-4 py-3.5 text-base text-white placeholder:text-white/30 outline-none transition-colors focus:border-pink-400/70 focus:bg-white/[0.06] ${
            right ? "pr-12" : ""
          }`}
          {...props}
        />
        {right && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
      {hint && <p className="mt-1.5 text-xs text-white/45">{hint}</p>}
    </div>
  );
}

// Single-choice chip group
export function ChoiceGroup({ label, options, value, onChange }) {
  return (
    <fieldset>
      {label && <legend className="mb-3 text-[15px] font-semibold text-white">{label}</legend>}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <motion.button
              key={opt}
              type="button"
              whileTap={{ scale: 0.95 }}
              aria-pressed={active}
              onClick={() => onChange(opt)}
              className={`focus-ring min-h-11 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? "border-transparent bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-lg shadow-pink-500/20"
                  : "border-line bg-white/[0.04] text-white/80 hover:bg-white/[0.08]"
              }`}
            >
              {opt}
            </motion.button>
          );
        })}
      </div>
    </fieldset>
  );
}

// One question in a glass card with big emoji tiles (used by Personality + Lifestyle steps).
// Options look like "🐶 Dog person": the first part is shown big as the icon.
export function QuestionCard({ number, label, options, value, onChange, cols = 2 }) {
  const done = !!value;
  return (
    <motion.fieldset
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (number - 1) * 0.06 }}
      className={`rounded-3xl border p-4 backdrop-blur-xl transition-colors ${
        done ? "border-pink-300/40 bg-surface" : "border-line bg-surface"
      }`}
    >
      <legend className="sr-only">{label}</legend>
      <div className="mb-3 flex items-center gap-2.5">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            done ? "bg-gradient-to-br from-pink-500 to-violet-500" : "bg-white/10 text-white/70"
          }`}
        >
          {done ? <Check className="h-4 w-4" aria-hidden /> : number}
        </span>
        <p className="text-[16px] font-semibold leading-snug">{label}</p>
      </div>
      <div className={`grid gap-2 ${cols === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {options.map((opt) => {
          const [icon, ...rest] = opt.split(" ");
          const text = rest.join(" ");
          const active = value === opt;
          return (
            <motion.button
              key={opt}
              type="button"
              whileTap={{ scale: 0.95 }}
              aria-pressed={active}
              onClick={() => onChange(opt)}
              className={`focus-ring relative flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition-colors cursor-pointer ${
                active
                  ? "border-transparent bg-gradient-to-br from-pink-500/90 to-violet-500/90 shadow-lg shadow-pink-500/20"
                  : "border-line bg-white/[0.05] hover:bg-white/[0.1]"
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden>
                {icon}
              </span>
              <span className={`text-[13px] font-medium leading-tight ${active ? "text-white" : "text-white/80"}`}>{text}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.fieldset>
  );
}

// Clean glass list row: photo · name + small line · action on the right
export function GlassRow({ src, name, age, sub, right, onClick, online = false, highlight = false, label }) {
  return (
    <div className={`flex items-center gap-3.5 px-4 py-3 ${highlight ? "bg-white/[0.05]" : ""}`}>
      <button
        type="button"
        onClick={onClick}
        aria-label={label || `View ${name}`}
        className="focus-ring flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl text-left cursor-pointer"
      >
        <Avatar src={src} name={name} size="h-[52px] w-[52px]" online={online} />
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[16px] ${highlight ? "font-bold" : "font-semibold"}`}>
            {name}
            {age ? <span className="font-normal text-white/60">, {age}</span> : null}
          </span>
          {sub && <span className={`block truncate text-[13px] ${highlight ? "text-white/90" : "text-white/55"}`}>{sub}</span>}
        </span>
      </button>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  );
}

// Round icon button for list rows (♥ ✕ ✓ chat…)
export function RoundAction({ label, onClick, children, primary = false }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`focus-ring flex h-11 w-11 items-center justify-center rounded-full cursor-pointer ${
        primary
          ? "bg-gradient-to-br from-pink-500 to-violet-500 text-white shadow-lg shadow-pink-500/25"
          : "border border-white/15 bg-white/10 text-white/80"
      }`}
    >
      {children}
    </motion.button>
  );
}

// Small rounded label (e.g. "Waiting", "⭐ 5")
export function Chip({ children, tone = "plain" }) {
  const tones = {
    plain: "bg-white/10 text-white/75",
    pink: "bg-pink-500/20 text-pink-200",
    sky: "bg-sky-400/20 text-sky-200",
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

// Short "time ago": now, 5m, 2h, 3d, 2w
export const ago = (ts) => {
  if (!ts) return "";
  const mins = Math.floor((Date.now() - new Date(ts)) / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h`;
  if (mins < 10080) return `${Math.floor(mins / 1440)}d`;
  return `${Math.floor(mins / 10080)}w`;
};

// Round profile picture with a fallback icon
export function Avatar({ src, name = "", size = "h-14 w-14", ring = false, online = false }) {
  return (
    <span className={`relative inline-flex shrink-0 ${size}`}>
      {ring ? (
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-500 to-violet-500 p-[2.5px]">
          <span className="block h-full w-full rounded-full bg-[#1a0b26] p-[2px]">
            <AvatarImg src={src} name={name} />
          </span>
        </span>
      ) : (
        <AvatarImg src={src} name={name} />
      )}
      {online && <span className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#1a0b26]" />}
    </span>
  );
}
function AvatarImg({ src, name }) {
  return src ? (
    <img src={src} alt={name} className="h-full w-full rounded-full object-cover" />
  ) : (
    <span className="flex h-full w-full items-center justify-center rounded-full bg-surface-2">
      <UserRound className="h-1/2 w-1/2 text-white/40" aria-hidden />
    </span>
  );
}

// Small uppercase section label with optional right-side action
export function SectionTitle({ children, action }) {
  return (
    <div className="mb-2.5 flex items-center justify-between px-1">
      <h2 className="text-[13px] font-semibold uppercase tracking-wider text-white/60">{children}</h2>
      {action}
    </div>
  );
}

// iOS-style grouped list: rounded glass box with divider lines between rows
export function ListGroup({ children, className = "" }) {
  return (
    <div className={`overflow-hidden rounded-3xl border border-line bg-surface backdrop-blur-xl divide-y divide-line ${className}`}>
      {children}
    </div>
  );
}

// Bottom sheet that slides up from the bottom of the screen
export function Sheet({ open, onClose, title, children, footer }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 backdrop-blur-[2px] font-app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-label={title}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => info.offset.y > 100 && onClose()}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-[28px] border border-line bg-[#1f0d30]/95 text-white shadow-2xl backdrop-blur-xl"
          >
            <div className="flex justify-center pt-2.5">
              <span className="h-1 w-10 rounded-full bg-white/25" aria-hidden />
            </div>
            {title && <h3 className="px-5 pt-3 pb-1 text-lg font-bold">{title}</h3>}
            <div className="max-h-[60dvh] overflow-y-auto px-5 py-3">{children}</div>
            <div className="px-5 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Turns API photo objects / strings into image src strings
export const photoSrc = (photo) => {
  if (!photo) return null;
  if (typeof photo === "string") return photo;
  const b64 = photo.base64;
  if (b64) {
    if (b64.startsWith("data:") || b64.startsWith("http")) return b64;
    return `data:image/jpeg;base64,${b64}`;
  }
  return photo.url || null;
};
