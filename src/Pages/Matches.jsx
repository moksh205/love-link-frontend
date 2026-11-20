// Matches — clean glass list
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HeartHandshake, MessageCircle } from "lucide-react";
import axiosInstance from "../utils/axios";
import Loading from "../components/Loading";
import CountUp from "../components/bits/CountUp";
import ProfileModal from "../components/ProfileModal";
import { EmptyState, GlassRow, ListGroup, PrimaryButton, RoundAction, SectionTitle, ago, photoSrc } from "../components/ui";
import { useHiddenUsers, visibleOnly } from "../utils/safety";
import { useChat } from "../components/ChatProvider";

export default function Matches() {
  const [allMatches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);
  const navigate = useNavigate();
  const chat = useChat();
  useHiddenUsers(); // re-render when someone is blocked / unmatched
  const matches = visibleOnly(allMatches);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await axiosInstance.get("actions/matches?page=0&size=50");
        setMatches(
          res.data.content.map((p) => ({
            id: p.id,
            name: p.name,
            age: p.age,
            bio: p.about || "",
            branch: p.branch,
            interests: p.interests,
            matchedAt: p.matchedAt,
            chatted: !!p.lastMessage,
            images: (p.photos || []).map(photoSrc).filter(Boolean),
          }))
        );
      } catch {
        // handled by axios interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const chatWith = (id) => navigate(`/chat?user=${id}`);

  if (loading) return <Loading label="Loading matches" />;

  if (matches.length === 0) {
    return (
      <EmptyState
        icon={HeartHandshake}
        title="No matches yet"
        text="When someone you liked likes you back, they'll show up here 💞"
        action={<PrimaryButton onClick={() => navigate("/browse")}>Start swiping</PrimaryButton>}
      />
    );
  }

  const fresh = matches.filter((m) => !m.chatted);
  const talking = matches.filter((m) => m.chatted);

  const row = (m, isNew) => {
    const unread = chat?.unread?.[String(m.id)] || 0;
    const sub = isNew
      ? `New match${m.matchedAt ? ` · ${ago(m.matchedAt)}` : ""} — say hi 👋`
      : [m.branch, m.matchedAt && `matched ${ago(m.matchedAt)} ago`].filter(Boolean).join(" · ");
    return (
      <GlassRow
        key={m.id}
        src={m.images?.[0]}
        name={m.name}
        age={m.age}
        sub={unread ? `${unread} new message${unread > 1 ? "s" : ""}` : sub}
        highlight={unread > 0}
        onClick={() => setPreview(m)}
        right={
          <RoundAction label={`Message ${m.name}`} primary={isNew || unread > 0} onClick={() => chatWith(m.id)}>
            <MessageCircle className="h-5 w-5" aria-hidden />
          </RoundAction>
        }
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Count */}
      <div className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4 backdrop-blur-xl">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-violet-500">
          <HeartHandshake className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <p className="text-[17px] font-bold">
            <CountUp to={matches.length} /> {matches.length === 1 ? "match" : "matches"}
          </p>
          <p className="text-[13px] text-white/60">
            {fresh.length ? `${fresh.length} waiting for your first message` : "Keep the convos going 💬"}
          </p>
        </div>
      </div>

      {fresh.length > 0 && (
        <section>
          <SectionTitle>New ✨</SectionTitle>
          <ListGroup>{fresh.map((m) => row(m, true))}</ListGroup>
        </section>
      )}

      {talking.length > 0 && (
        <section>
          <SectionTitle>Talking</SectionTitle>
          <ListGroup>{talking.map((m) => row(m, false))}</ListGroup>
        </section>
      )}

      {preview && (
        <ProfileModal profile={preview} canUnmatch onMessage={() => chatWith(preview.id)} onClose={() => setPreview(null)} />
      )}
    </div>
  );
}
