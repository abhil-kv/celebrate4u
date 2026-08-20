"use client";

import { useState } from "react";
import Link from "next/link";

// Thin client-side wrapper around the server-rendered public site: adds
// the "copy link" bar. The template markup itself stays a server
// component so the page can be statically generated / ISR'd.
export default function PublicSiteChrome({ slug }) {
  const [copied, setCopied] = useState(false);

  function copyLink() {
    const url = `${window.location.origin}/${slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="lc-public-bar">
      <span style={{ fontSize: 12.5, color: "var(--muted)" }}>🔒 Live</span>
      <span className="lc-public-url lc-mono">
        {typeof window !== "undefined" ? window.location.host : "letscelebrate.app"}/{slug}
      </span>
      <button className="lc-btn lc-btn-sm lc-btn-primary" onClick={copyLink}>
        {copied ? "Copied ✓" : "Copy link"}
      </button>
      <Link className="lc-btn lc-btn-sm lc-btn-ghost" href="/create">
        Build your own
      </Link>
    </div>
  );
}
