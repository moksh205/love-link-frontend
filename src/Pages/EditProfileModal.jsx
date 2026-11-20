// Edit profile — Instagram-style: round photo on top, photo strip, then flat "label | value" rows.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Lock, Plus, UserRound, X } from "lucide-react";
import { toast } from "react-toastify";
import axiosInstance, { getUser } from "../utils/axios";
import { ChoiceGroup, Sheet } from "../components/ui";
import { BRANCH_OPTIONS, LIFESTYLE_QUESTIONS, PERSONALITY_QUESTIONS } from "../data/profileOptions";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_PHOTOS = 6;

// Grey section heading (like Instagram's "Profile information")
function SectionHeading({ children }) {
  return <h3 className="px-4 pt-7 pb-1 text-[15px] font-semibold text-white">{children}</h3>;
}

// "Label | text input" row with a thin line under the input
function FieldRow({ id, label, children }) {
  return (
    <div className="flex items-start gap-3 px-4 py-2.5">
      <label htmlFor={id} className="w-[92px] shrink-0 pt-2.5 text-[15px] text-white">
        {label}
      </label>
      <div className="min-w-0 flex-1 border-b border-white/15 focus-within:border-pink-300/70">{children}</div>
    </div>
  );
}

// "Label | value >" row that opens a picker
function PickRow({ label, value, onClick, locked = false }) {
  return (
    <button
      type="button"
      onClick={locked ? undefined : onClick}
      disabled={locked}
      className="focus-ring flex w-full items-start gap-3 px-4 py-2.5 text-left active:bg-white/[0.04] disabled:cursor-default cursor-pointer"
    >
      <span className="w-[92px] shrink-0 pt-2.5 text-[15px] text-white">{label}</span>
      <span className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 border-b border-white/15">
        <span className={`truncate text-[15px] ${value ? "text-white/85" : "text-white/40"}`}>{value || "Add"}</span>
        {locked ? (
          <Lock className="h-4 w-4 shrink-0 text-white/40" aria-hidden />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-white/40" aria-hidden />
        )}
      </span>
    </button>
  );
}

// Hidden file input wrapped in a label, so any "add photo" control can open the picker
function AddPhoto({ onChange, className, children, label = "Add photo" }) {
  return (
    <label className={`relative cursor-pointer ${className}`}>
      {children}
      <span className="sr-only">{label}</span>
      <input
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        onChange={onChange}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}

export default function EditProfileModal({ profile, onClose, onSave }) {
  const [isSaving, setIsSaving] = useState(false);
  const [picker, setPicker] = useState(null); // { key, label, options, cols?, chips? }

  const [name, setName] = useState(profile.name || "");
  const [age, setAge] = useState(profile.age || "");
  const [bio, setBio] = useState(profile.about || "");
  const [fields, setFields] = useState({
    branch: profile.branch || "",
    zodiacSign: profile.zodiacSign || "",
    relationshipGoal: profile.relationshipGoal || "",
    petPreference: profile.petPreference || "",
    partyStyle: profile.partyStyle || "",
    communicationStyle: profile.communicationStyle || "",
    loveLanguage: profile.loveLanguage || "",
    intellectualTurnOn: profile.intellectualTurnOn || "",
    weekendVibe: profile.weekendVibe || "",
  });
  const gender = profile.gender || "";

  const [images, setImages] = useState(
    (profile.photos || []).map((photo) => ({
      url: photo.base64 || photo.url,
      fileName: photo.url ? photo.url.split("/").pop() : null,
      file: null,
    }))
  );

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !picker && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, picker]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error(`"${file.name}" is not a supported image format.`);
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error(`"${file.name}" is bigger than 5MB.`);
      return;
    }
    setImages((prev) => [...prev, { url: URL.createObjectURL(file), file }]);
    e.target.value = "";
  };

  const handleDelete = async (index) => {
    const img = images[index];
    if (img.file) URL.revokeObjectURL(img.url);

    if (!img.file && img.fileName) {
      try {
        await axiosInstance.delete("/user-profiles/image", {
          data: { userId: getUser(), imageUrl: `/uploads/${img.fileName}` },
        });
        toast.success("Photo deleted");
      } catch {
        return;
      }
    }
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    const user = getUser();
    if (!user) return;
    setIsSaving(true);

    const profileData = { name, age, gender, about: bio, ...fields };
    const formData = new FormData();
    formData.append("profile", new Blob([JSON.stringify(profileData)], { type: "application/json" }));
    images.forEach((img) => img.file && formData.append("images", img.file));
    formData.append("userId", user);

    try {
      await axiosInstance.post("/user-profiles", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Profile saved ✨");
      onSave();
      onClose();
    } catch {
      toast.error("Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const mainPhoto = images[0]?.url;
  const canAdd = images.length < MAX_PHOTOS;
  const inputCls = "w-full bg-transparent py-2.5 text-[15px] text-white placeholder:text-white/40 outline-none";

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 340, damping: 36 }}
      role="dialog"
      aria-label="Edit profile"
      className="fixed inset-0 z-50 flex flex-col bg-[#12061c]/90 font-app text-white backdrop-blur-2xl"
    >
      {/* Top bar: Cancel | Edit profile | Done */}
      <header className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-white/10 px-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <button
          onClick={onClose}
          className="focus-ring min-h-11 justify-self-start rounded-full px-3 text-[16px] text-white cursor-pointer"
        >
          Cancel
        </button>
        <h2 className="text-[17px] font-bold">Edit profile</h2>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="focus-ring min-h-11 justify-self-end rounded-full px-3 text-[16px] font-bold text-pink-300 disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? "Saving…" : "Done"}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto pb-[max(2rem,env(safe-area-inset-bottom))]">
        {/* Round main photo + change link */}
        <div className="flex flex-col items-center pt-6">
          <div className="rounded-full bg-gradient-to-tr from-pink-500 via-fuchsia-500 to-violet-500 p-[3px]">
            <div className="rounded-full bg-[#1a0b26] p-[3px]">
              {mainPhoto ? (
                <img src={mainPhoto} alt="Main" className="h-24 w-24 rounded-full object-cover" />
              ) : (
                <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/10">
                  <UserRound className="h-10 w-10 text-white/40" aria-hidden />
                </span>
              )}
            </div>
          </div>
          {canAdd ? (
            <AddPhoto onChange={handleImageChange} className="mt-3 rounded-full px-3 py-1.5" label="Add a new photo">
              <span className="text-[15px] font-semibold text-pink-300">Add photo</span>
            </AddPhoto>
          ) : (
            <p className="mt-3 text-sm text-white/50">You have the max {MAX_PHOTOS} photos</p>
          )}
        </div>

        {/* Photo strip */}
        <div className="mt-4 px-4">
          <div className="mb-2 flex items-baseline justify-between">
            <p className="text-sm font-semibold">Your photos</p>
            <p className="text-xs text-white/50">
              {images.length}/{MAX_PHOTOS} · first one is your main photo
            </p>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
            {images.map((img, idx) => (
              <div key={img.url} className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-xl bg-white/10">
                <img src={img.url} alt={`Photo ${idx + 1}`} className="h-full w-full object-cover" />
                <button
                  onClick={() => handleDelete(idx)}
                  aria-label={`Delete photo ${idx + 1}`}
                  className="focus-ring absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 backdrop-blur cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            ))}
            {canAdd && (
              <AddPhoto onChange={handleImageChange} className="flex h-24 w-[72px] shrink-0 items-center justify-center rounded-xl border border-dashed border-white/25 bg-white/[0.04]">
                <Plus className="h-6 w-6 text-white/70" aria-hidden />
              </AddPhoto>
            )}
          </div>
          <p className="mt-2 text-xs text-white/45">
            Deleting is instant. New photos are added when you tap Done. You can&apos;t delete your only photo.
          </p>
        </div>

        {/* Basic info */}
        <div className="mt-3 border-t border-white/10">
          <FieldRow id="ep-name" label="Name">
            <input id="ep-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className={inputCls} />
          </FieldRow>
          <FieldRow id="ep-age" label="Age">
            <input
              id="ep-age"
              type="number"
              inputMode="numeric"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              placeholder="Age"
              className={`${inputCls} no-spin`}
            />
          </FieldRow>
          <FieldRow id="ep-bio" label="Bio">
            <textarea
              id="ep-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Bio"
              className={`${inputCls} no-resize leading-relaxed`}
            />
            <p className="pb-1 text-right text-[11px] text-white/40">{bio.length}/300</p>
          </FieldRow>
          <PickRow label="Gender" value={gender} locked />
          <PickRow
            label="Branch"
            value={fields.branch}
            onClick={() => setPicker({ key: "branch", label: "Your branch", options: BRANCH_OPTIONS, chips: true })}
          />
        </div>

        {/* Lifestyle */}
        <SectionHeading>Lifestyle</SectionHeading>
        {LIFESTYLE_QUESTIONS.map((q) => (
          <PickRow key={q.key} label={q.short} value={fields[q.key]} onClick={() => setPicker(q)} />
        ))}

        {/* Personality */}
        <SectionHeading>Personality</SectionHeading>
        {PERSONALITY_QUESTIONS.map((q) => (
          <PickRow key={q.key} label={q.short} value={fields[q.key]} onClick={() => setPicker(q)} />
        ))}
      </div>

      {/* Picker sheet */}
      <Sheet open={!!picker} onClose={() => setPicker(null)} title={picker?.label}>
        {picker &&
          (picker.chips ? (
            <ChoiceGroup
              options={picker.options}
              value={fields[picker.key]}
              onChange={(v) => {
                setFields((prev) => ({ ...prev, [picker.key]: v }));
                setPicker(null);
              }}
            />
          ) : (
            // Same emoji tiles as the setup steps
            <div className={`grid gap-2 ${picker.cols === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
              {picker.options.map((opt) => {
                const [icon, ...rest] = opt.split(" ");
                const active = fields[picker.key] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setFields((prev) => ({ ...prev, [picker.key]: opt }));
                      setPicker(null);
                    }}
                    className={`focus-ring flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center cursor-pointer ${
                      active
                        ? "border-transparent bg-gradient-to-br from-pink-500/90 to-violet-500/90"
                        : "border-line bg-white/[0.05] active:bg-white/[0.1]"
                    }`}
                  >
                    <span className="text-2xl leading-none" aria-hidden>
                      {icon}
                    </span>
                    <span className="text-[13px] font-medium leading-tight">{rest.join(" ")}</span>
                  </button>
                );
              })}
            </div>
          ))}
      </Sheet>
    </motion.div>
  );
}
