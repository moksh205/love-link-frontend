// Bottom sheet with Unmatch / Block / Report for a person.
import { useState } from "react";
import { toast } from "react-toastify";
import { Ban, ChevronLeft, Flag, HeartOff } from "lucide-react";
import { ListGroup, PrimaryButton, Sheet } from "./ui";
import { REPORT_REASONS, blockUser, reportUser, unmatchUser } from "../utils/safety";

export default function SafetySheet({ user, open, onClose, canUnmatch = false, onDone }) {
  const [mode, setMode] = useState("menu"); // "menu" | "report" | "confirm-block" | "confirm-unmatch"
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [busy, setBusy] = useState(false);
  const name = user?.name || "this person";

  const close = () => {
    onClose();
    setTimeout(() => {
      setMode("menu");
      setReason("");
      setDetails("");
      setAlsoBlock(true);
    }, 300);
  };

  const finish = (action, message) => {
    toast.success(message);
    close();
    onDone?.(action);
  };

  const doUnmatch = async () => {
    setBusy(true);
    await unmatchUser(user.id);
    setBusy(false);
    finish("unmatch", `You unmatched ${name}`);
  };

  const doBlock = async () => {
    setBusy(true);
    await blockUser(user.id);
    setBusy(false);
    finish("block", `${name} is blocked. You won't see each other again.`);
  };

  const doReport = async () => {
    if (!reason) return;
    setBusy(true);
    await reportUser(user.id, reason, details.trim());
    if (alsoBlock) await blockUser(user.id);
    setBusy(false);
    finish(alsoBlock ? "block" : "report", "Thanks for reporting. Our team will review it.");
  };

  const Row = ({ icon: Icon, label, sub, danger, onClick }) => (
    <button
      onClick={onClick}
      className="focus-ring flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-left active:bg-white/[0.06] cursor-pointer"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger ? "bg-red-500/15" : "bg-white/10"}`}>
        <Icon className={`h-5 w-5 ${danger ? "text-red-300" : "text-white"}`} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className={`block font-semibold ${danger ? "text-red-300" : ""}`}>{label}</span>
        <span className="block text-xs text-white/55">{sub}</span>
      </span>
    </button>
  );

  const titles = {
    menu: name,
    report: `Report ${name}`,
    "confirm-block": `Block ${name}?`,
    "confirm-unmatch": `Unmatch ${name}?`,
  };

  return (
    <Sheet open={open} onClose={close} title={titles[mode]}>
      {mode !== "menu" && (
        <button
          onClick={() => setMode("menu")}
          className="focus-ring -mt-1 mb-3 flex items-center gap-1 rounded text-sm text-white/60 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden /> Back
        </button>
      )}

      {mode === "menu" && (
        <ListGroup>
          {canUnmatch && (
            <Row icon={HeartOff} label="Unmatch" sub="Remove the match and the chat" onClick={() => setMode("confirm-unmatch")} />
          )}
          <Row icon={Ban} label="Block" sub="They can't see you or message you" danger onClick={() => setMode("confirm-block")} />
          <Row icon={Flag} label="Report" sub="Tell us if something's wrong" danger onClick={() => setMode("report")} />
        </ListGroup>
      )}

      {mode === "confirm-unmatch" && (
        <div className="space-y-4">
          <p className="text-[15px] text-white/75">You&apos;ll lose the match and your chat with {name}. This can&apos;t be undone.</p>
          <PrimaryButton className="w-full py-4" disabled={busy} onClick={doUnmatch}>
            {busy ? "Unmatching…" : "Unmatch"}
          </PrimaryButton>
        </div>
      )}

      {mode === "confirm-block" && (
        <div className="space-y-4">
          <p className="text-[15px] text-white/75">
            {name} won&apos;t be able to see your profile or message you, and you won&apos;t see them anywhere.
          </p>
          <button
            disabled={busy}
            onClick={doBlock}
            className="focus-ring w-full rounded-full bg-red-500 py-4 font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            {busy ? "Blocking…" : `Block ${name}`}
          </button>
        </div>
      )}

      {mode === "report" && (
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-white/70">What&apos;s the problem?</legend>
            <div className="space-y-2">
              {REPORT_REASONS.map((r) => (
                <label
                  key={r}
                  className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 ${
                    reason === r ? "border-pink-300/60 bg-pink-500/15" : "border-line bg-white/[0.04]"
                  }`}
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={r}
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="h-4 w-4 accent-pink-500"
                  />
                  <span className="text-[15px]">{r}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="report-details" className="mb-1.5 block text-sm font-medium text-white/70">
              More details (optional)
            </label>
            <textarea
              id="report-details"
              rows={3}
              maxLength={500}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="no-resize w-full rounded-2xl border border-line bg-white/[0.05] px-4 py-3 text-base outline-none focus:border-pink-300/60"
              placeholder="What happened?"
            />
          </div>
          <label className="flex items-center gap-3 text-[15px]">
            <input type="checkbox" checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} className="h-5 w-5 accent-pink-500" />
            Also block {name}
          </label>
          <button
            disabled={!reason || busy}
            onClick={doReport}
            className="focus-ring w-full rounded-full bg-red-500 py-4 font-semibold text-white disabled:opacity-40 cursor-pointer"
          >
            {busy ? "Sending…" : "Send report"}
          </button>
        </div>
      )}
    </Sheet>
  );
}
