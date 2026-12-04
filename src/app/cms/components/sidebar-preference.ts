"use client";

import { useSyncExternalStore } from "react";

const KEY = "sampoerna.cms.sidebar-collapsed";
const CHANGE_EVENT = "sampoerna:cms-sidebar-change";
let memoryOverride: boolean | undefined;

function snapshot() {
  if (memoryOverride !== undefined) return memoryOverride;
  try { return window.localStorage.getItem(KEY) === "true"; }
  catch { return false; }
}
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGE_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGE_EVENT, notify);
  };
}
const serverSnapshot = () => false;

export function useSidebarPreference() {
  const collapsed = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  function toggle() {
    const next = !snapshot();
    try {
      window.localStorage.setItem(KEY, String(next));
      memoryOverride = undefined;
    } catch {
      // The toggle still works when storage is blocked or full.
      memoryOverride = next;
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
  return { collapsed, toggle };
}
