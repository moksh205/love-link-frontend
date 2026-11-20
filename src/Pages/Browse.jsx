import { useState, useEffect, useRef, useMemo } from "react";
import { SearchX, SlidersHorizontal } from "lucide-react";
import Stack from "../components/Stack";
import ProfileCard from "../components/ProfileCard";
import axiosInstance, { fetchProfile, getUser } from "../utils/axios";
import Loading from "../components/Loading";
import { EmptyState, GenderPrompt, IconButton, PrimaryButton, Sheet } from "../components/ui";
import { BRANCH_OPTIONS } from "../data/profileOptions";
import { useHiddenUsers, visibleOnly } from "../utils/safety";

const AGE_MIN = 18;
const AGE_MAX = 35;
const DEFAULT_FILTERS = { minAge: AGE_MIN, maxAge: AGE_MAX, branches: [] };
const filtersKey = () => `discoverFilters:${JSON.stringify(getUser())}`;

const loadFilters = () => {
  try {
    return { ...DEFAULT_FILTERS, ...JSON.parse(localStorage.getItem(filtersKey())) };
  } catch {
    return DEFAULT_FILTERS;
  }
};

const countActive = (f) =>
  (f.minAge !== AGE_MIN || f.maxAge !== AGE_MAX ? 1 : 0) + (f.branches.length ? 1 : 0);

export default function Browse() {
  const [allProfiles, setAllProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({});
  const [showGenderPopup, setShowGenderPopup] = useState(false);
  const [filters, setFilters] = useState(loadFilters);
  const [draft, setDraft] = useState(filters); // edited inside the sheet
  const [filterOpen, setFilterOpen] = useState(false);
  const hidden = useHiddenUsers();
  const deckRef = useRef(null);
  const [deckSize, setDeckSize] = useState({ width: 340, height: 480 });

  // Tall card: use almost all the height available
  useEffect(() => {
    const el = deckRef.current;
    if (!el) return;
    const measure = () => {
      const width = Math.min(400, el.clientWidth);
      const height = Math.max(420, Math.min(width * 1.85, el.clientHeight - 20));
      setDeckSize({ width: Math.round(width), height: Math.round(height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await fetchProfile();
        setProfile(data);
        if (!data.gender || typeof data.gender !== "string" || !data.gender.trim()) {
          setShowGenderPopup(true);
          setLoading(false);
        }
      } catch {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  useEffect(() => {
    if (showGenderPopup || !profile?.gender || typeof profile.gender !== "string") return;
    const myGender = profile.gender.trim().toLowerCase();
    const lookingFor = myGender === "male" ? "female" : myGender === "female" ? "male" : null;
    if (!lookingFor) return;

    const fetchProfiles = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get("user-profiles/browse", {
          params: { lookingForGender: lookingFor, page: 0, size: 50 },
        });
        setAllProfiles(response.data.content.map((p) => ({ ...p, images: p.photos || [] })));
      } catch {
        // handled by axios interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, [profile, showGenderPopup]);

  // Apply filters + hide blocked people (memoized so the deck isn't reset on every render)
  const cards = useMemo(
    () =>
      visibleOnly(allProfiles).filter((p) => {
        const age = Number(p.age);
        if (age && (age < filters.minAge || (filters.maxAge < AGE_MAX && age > filters.maxAge))) return false;
        if (filters.branches.length && !filters.branches.includes(p.branch)) return false;
        return true;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allProfiles, filters, hidden]
  );

  const active = countActive(filters);

  const applyFilters = (f) => {
    setFilters(f);
    try {
      localStorage.setItem(filtersKey(), JSON.stringify(f));
    } catch {
      // ignore
    }
    setFilterOpen(false);
  };

  const stepAge = (field, d) =>
    setDraft((prev) => {
      const next = { ...prev, [field]: Math.min(AGE_MAX, Math.max(AGE_MIN, prev[field] + d)) };
      if (next.minAge > next.maxAge) next[field === "minAge" ? "maxAge" : "minAge"] = next[field];
      return next;
    });

  const toggleBranch = (b) =>
    setDraft((prev) => ({
      ...prev,
      branches: prev.branches.includes(b) ? prev.branches.filter((x) => x !== b) : [...prev.branches, b],
    }));

  return (
    <div ref={deckRef} className="deck-fill relative flex w-full flex-col items-center justify-center">
      {/* Filters button */}
      {!loading && !showGenderPopup && (
        <div className="absolute right-0 top-0 z-30">
          <IconButton
            label={`Filters${active ? ` (${active} on)` : ""}`}
            onClick={() => {
              setDraft(filters);
              setFilterOpen(true);
            }}
            className="relative bg-black/35 backdrop-blur-md"
          >
            <SlidersHorizontal className="h-5 w-5" aria-hidden />
            {active > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold">
                {active}
              </span>
            )}
          </IconButton>
        </div>
      )}

      {loading ? (
        <Loading label="Finding people" />
      ) : showGenderPopup ? (
        <GenderPrompt feature="browsing" />
      ) : cards.length === 0 ? (
        <div className="w-full max-w-md">
          <EmptyState
            icon={SearchX}
            title={active ? "No one matches your filters" : "No one new right now"}
            text={active ? "Try a wider age range or more branches." : "Check back later — new people join every day."}
            action={
              active ? (
                <PrimaryButton onClick={() => applyFilters(DEFAULT_FILTERS)}>Clear filters</PrimaryButton>
              ) : null
            }
          />
        </div>
      ) : (
        <Stack
          cardsData={cards}
          sensitivity={140}
          cardDimensions={deckSize}
          renderCard={(p) => <ProfileCard profile={p} />}
        />
      )}

      {/* Filter sheet */}
      <Sheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filters"
        footer={
          <div className="flex gap-2">
            <button
              onClick={() => setDraft(DEFAULT_FILTERS)}
              className="focus-ring flex-1 rounded-full bg-white/10 py-3.5 text-sm font-semibold cursor-pointer"
            >
              Reset
            </button>
            <PrimaryButton className="flex-[2] py-3.5" onClick={() => applyFilters(draft)}>
              Show people
            </PrimaryButton>
          </div>
        }
      >
        <div className="space-y-6 pb-2">
          {/* Age */}
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h4 className="font-semibold">Age</h4>
              <span className="text-sm text-pink-200">
                {draft.minAge} – {draft.maxAge}
                {draft.maxAge === AGE_MAX ? "+" : ""}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["minAge", "From"],
                ["maxAge", "To"],
              ].map(([field, label]) => (
                <div key={field} className="flex items-center justify-between rounded-2xl border border-line bg-white/[0.05] p-1.5">
                  <IconButton label={`${label} age down`} onClick={() => stepAge(field, -1)}>
                    −
                  </IconButton>
                  <div className="text-center">
                    <p className="text-[11px] text-white/55">{label}</p>
                    <p className="text-lg font-bold">{draft[field]}</p>
                  </div>
                  <IconButton label={`${label} age up`} onClick={() => stepAge(field, 1)}>
                    +
                  </IconButton>
                </div>
              ))}
            </div>
          </section>

          {/* Branch */}
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h4 className="font-semibold">Branch</h4>
              <span className="text-sm text-white/55">{draft.branches.length ? `${draft.branches.length} selected` : "Any"}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {BRANCH_OPTIONS.map((b) => {
                const on = draft.branches.includes(b);
                return (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleBranch(b)}
                    className={`focus-ring min-h-11 rounded-full border px-4 text-sm font-medium cursor-pointer ${
                      on ? "border-transparent bg-gradient-to-r from-pink-500 to-violet-500" : "border-line bg-white/[0.05] text-white/80"
                    }`}
                  >
                    {b}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </Sheet>
    </div>
  );
}
