"use client";

import { useEffect, useState } from "react";
import { CmsIcon } from "./icons";

export function CmsToast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (hovered || focused) return;
    const timer = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss, hovered, focused]);

  return <aside className="cms-toast" aria-label="Notifikasi"
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <span className="cms-toast-icon"><CmsIcon name="check" size={19} /></span>
    <div className="cms-toast-copy" role="status" aria-live="polite" aria-atomic="true"><strong>Berhasil</strong><p>{message}</p></div>
    <button className="cms-toast-close" type="button" onClick={onDismiss} aria-label="Tutup notifikasi"><CmsIcon name="close" size={16} /></button>
  </aside>;
}
