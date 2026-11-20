// Safety tools: report, block and unmatch.
//
// Blocked / unmatched people are also remembered on this device, so they disappear
// from every list right away — even before the backend supports these endpoints.
//
// Backend endpoints this calls (add them on the server):
//   POST   /reports                    body { reportedUserId, reason, details }
//   POST   /users/block/{userId}
//   DELETE /actions/match/{userId}     (unmatch)
import { useSyncExternalStore } from "react";
import axiosInstance from "./axios";

// Saved per account: hiddenUsers:<userId> = { [id]: "blocked" | "unmatched" }
const KEY = "hiddenUsers";
const keyFor = () => `${KEY}:${localStorage.getItem("user") || "anon"}`;
const EVENT = "hidden-users-change";

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
};

let cacheKey = null;
let cache = {};
// Re-read when a different account logs in
const current = () => {
  const k = keyFor();
  if (k !== cacheKey) {
    cacheKey = k;
    cache = read(k);
  }
  return cache;
};

const hide = (id, why) => {
  cache = { ...current(), [String(id)]: why };
  try {
    localStorage.setItem(cacheKey, JSON.stringify(cache));
  } catch {
    // storage blocked: still hidden for this session
  }
  window.dispatchEvent(new Event(EVENT));
};

export const isHidden = (id) => !!current()[String(id)];

// Remove blocked / unmatched people from any list of profiles
export const visibleOnly = (list = []) => list.filter((p) => !isHidden(p?.id));

// React hook: re-renders when someone is blocked or unmatched
export function useHiddenUsers() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(EVENT, cb);
      return () => window.removeEventListener(EVENT, cb);
    },
    current
  );
}

export const REPORT_REASONS = [
  "Fake profile",
  "Inappropriate photos",
  "Harassment or bullying",
  "Spam or scam",
  "Not a JIIT student",
  "Underage",
  "Something else",
];

// Backend call that never shows an error toast (endpoint may not exist yet)
const quiet = (p) => p.catch(() => null);

export async function reportUser(id, reason, details = "") {
  await quiet(axiosInstance.post("/reports", { reportedUserId: id, reason, details }, { silent: true }));
}

export async function blockUser(id) {
  hide(id, "blocked");
  await quiet(axiosInstance.post(`/users/block/${id}`, null, { silent: true }));
}

export async function unmatchUser(id) {
  hide(id, "unmatched");
  await quiet(axiosInstance.delete(`/actions/match/${id}`, { silent: true }));
}
