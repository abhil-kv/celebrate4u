"use client";

import Link from "next/link";

export default function Nav({ mode = "landing", onExit }) {
  return (
    <div className="lc-nav">
      <Link href="/" className="lc-logo">
        <div className="lc-logo-mark" />
        <span className="lc-logo-text lc-serif">Let&apos;s Celebrate</span>
      </Link>
      {mode === "landing" && (
        <Link href="/create" className="lc-btn lc-btn-primary">
          Let&apos;s Celebrate
        </Link>
      )}
      {mode === "wizard" && (
        <button className="lc-btn lc-btn-ghost lc-btn-sm" onClick={onExit}>
          Exit
        </button>
      )}
      {mode === "public" && (
        <span className="lc-mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>
          PUBLISHED
        </span>
      )}
    </div>
  );
}
