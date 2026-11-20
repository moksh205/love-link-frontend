// Last setup step: add photos, then create the profile
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Image as ImageIcon, Plus, X } from "lucide-react";
import StepLayout from "./StepLayout";
import axiosInstance, { getUser } from "../../utils/axios";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];

const SETUP_KEYS = [
  "profile_current_step",
  "profile_name",
  "profile_age",
  "profile_gender",
  "profile_interests",
  "profile_lifestyle",
];

// Everything the earlier steps saved in localStorage, in the shape the backend expects
function collectProfileData() {
  const read = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "{}");
    } catch {
      return {};
    }
  };
  const lifestyle = read("profile_lifestyle");
  const interests = read("profile_interests");

  return {
    name: localStorage.getItem("profile_name"),
    age: localStorage.getItem("profile_age"),
    gender: localStorage.getItem("profile_gender"),
    communicationStyle: interests.communication || "",
    intellectualTurnOn: interests.intellectual || "",
    loveLanguage: interests.loveLanguage || "",
    weekendVibe: interests.weekend || "",
    relationshipGoal: lifestyle.relationshipGoal || "",
    petPreference: lifestyle.petPreference || "",
    partyStyle: lifestyle.partyStyle || "",
    zodiacSign: lifestyle.zodiacSign || "",
    about: "",
    branch: "",
  };
}

export default function Photos({ back }) {
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Only JPG or PNG photos are allowed.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Photo is too large (max 5 MB).");
      return;
    }
    setImages((prev) => [...prev, { url: URL.createObjectURL(file), file }]);
    e.target.value = null; // so the same file can be picked again
  };

  const handleDelete = (index) => {
    const img = images[index];
    if (img.file) URL.revokeObjectURL(img.url);
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const submitProfile = async (withImages) => {
    const user = getUser();
    if (!user) {
      setIsSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append("profile", new Blob([JSON.stringify(collectProfileData())], { type: "application/json" }));
    formData.append("userId", user);
    if (withImages) images.forEach((img) => formData.append("images", img.file));

    try {
      await axiosInstance.post("/user-profiles", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      SETUP_KEYS.forEach((k) => localStorage.removeItem(k));
      setTimeout(() => navigate("/browse"), 1000);
    } catch {
      setIsSubmitting(false); // let the user try again
    }
  };

  const handleSubmit = () => {
    if (images.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    submitProfile(true);
  };

  const handleSkip = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    submitProfile(false);
  };

  return (
    <StepLayout
      back={back}
      eyebrow="Last step"
      title="Add your photos"
      subtitle="Add up to 6 recent pics. Profiles with photos get way more likes."
      onContinue={handleSubmit}
      disabled={images.length === 0 || isSubmitting}
      continueLabel={isSubmitting ? "Setting up your profile…" : images.length ? "Finish setup" : "Add at least 1 photo"}
      footerExtra={
        <button
          onClick={handleSkip}
          disabled={isSubmitting}
          className="focus-ring mt-2 w-full rounded-full py-3 text-sm font-medium text-white/65 hover:text-white disabled:opacity-40 cursor-pointer"
        >
          Skip for now
        </button>
      }
    >
      <div className="grid grid-cols-3 gap-2.5">
        {images.map((img, i) => (
          <div key={img.url} className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface">
            <img src={img.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold backdrop-blur">
                Main
              </span>
            )}
            <button
              onClick={() => handleDelete(i)}
              aria-label={`Remove photo ${i + 1}`}
              className="focus-ring absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ))}

        {images.length < 6 &&
          Array.from({ length: 6 - images.length }).map((_, i) => (
            <label
              key={`upload-${i}`}
              className="relative flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-white/20 bg-white/[0.04] text-white/40 transition-colors hover:border-pink-400/50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 text-white">
                <Plus className="h-5 w-5" aria-hidden />
              </span>
              <span className="sr-only">Add photo</span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                onChange={handleImageChange}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
          ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-white/55">
        <ImageIcon className="h-4 w-4" aria-hidden /> JPG or PNG, up to 5 MB each. First photo is your main one.
      </p>
    </StepLayout>
  );
}
