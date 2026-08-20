"use client";

import { useState } from "react";
import { TONES } from "@/lib/constants";

export default function CaptionModal({ eventType, modalImage, setModalImage, onSave }) {
  const [generating, setGenerating] = useState(false);
  if (!modalImage) return null;

  async function onGenerate() {
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType, tone: modalImage.tone, keywords: modalImage.keywords }),
      });
      if (!res.ok) throw new Error("request failed");
      const data = await res.json();
      setModalImage((m) => ({ ...m, text: data.text || m.text }));
    } catch {
      alert("Couldn't reach the caption generator — try writing one instead.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="lc-modal-bg" onClick={() => setModalImage(null)}>
      <div className="lc-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="lc-serif">Add a memory for this photo</h3>
        <p className="lc-modal-sub">A line or two is plenty.</p>
        <img className="lc-modal-preview" src={modalImage.url} alt="" />

        <div className="lc-field">
          <label>Caption / story</label>
          <textarea
            value={modalImage.text}
            placeholder="What was happening here?"
            onChange={(e) => setModalImage((m) => ({ ...m, text: e.target.value }))}
          />
        </div>

        <div className="lc-field-row">
          <div className="lc-field">
            <label>Tone</label>
            <select value={modalImage.tone} onChange={(e) => setModalImage((m) => ({ ...m, tone: e.target.value }))}>
              {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="lc-field">
            <label>Keywords (optional)</label>
            <input
              type="text" placeholder="e.g. beach, laughing, first trip"
              value={modalImage.keywords}
              onChange={(e) => setModalImage((m) => ({ ...m, keywords: e.target.value }))}
            />
          </div>
        </div>

        <button className="lc-ai-btn" onClick={onGenerate} disabled={generating}>
          {generating ? "Writing…" : "✨ Generate with AI"}
        </button>

        <div className="lc-modal-actions">
          <button className="lc-btn lc-btn-ghost" onClick={() => setModalImage(null)}>Cancel</button>
          <button className="lc-btn lc-btn-dark" onClick={onSave}>Save</button>
        </div>
      </div>
    </div>
  );
}
