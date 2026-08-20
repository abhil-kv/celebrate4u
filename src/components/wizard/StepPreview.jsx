"use client";

import { useState } from "react";
import RenderTemplate from "@/components/templates/RenderTemplate";

function Toggle({ label, k, meta, setMeta }) {
  return (
    <div className="lc-toggle-row">
      <span>{label}</span>
      <button className={`lc-switch ${meta[k] ? "on" : ""}`} onClick={() => setMeta((m) => ({ ...m, [k]: !m[k] }))}>
        <span className="lc-knob" />
      </button>
    </div>
  );
}

export default function StepPreview({
  meta, setMeta, images, setImages, templateId, labels, setModalImage, onBack, onPublish, publishing,
}) {
  const [device, setDevice] = useState("mobile");
  const deviceWidth = device === "mobile" ? 380 : device === "tablet" ? 620 : 960;

  function moveImage(id, dir) {
    setImages((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      const swapWith = idx + dir;
      if (swapWith < 0 || swapWith >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[swapWith]] = [next[swapWith], next[idx]];
      return next;
    });
  }

  return (
    <div className="lc-edit-layout">
      <div>
        <div className="lc-panel" style={{ marginBottom: 16 }}>
          <h3>Details</h3>
          <div className="lc-field"><label>Title</label>
            <input value={meta.title} onChange={(e) => setMeta((m) => ({ ...m, title: e.target.value }))} placeholder="Priya & Raj" />
          </div>
          <div className="lc-field-row">
            <div className="lc-field"><label>Date</label>
              <input value={meta.date} onChange={(e) => setMeta((m) => ({ ...m, date: e.target.value }))} placeholder="Dec 12, 2026" />
            </div>
            <div className="lc-field"><label>Time</label>
              <input value={meta.time} onChange={(e) => setMeta((m) => ({ ...m, time: e.target.value }))} placeholder="5:00 PM" />
            </div>
          </div>
          <div className="lc-field"><label>Venue</label>
            <input value={meta.venue} onChange={(e) => setMeta((m) => ({ ...m, venue: e.target.value }))} placeholder="Taj Palace, Jaipur" />
          </div>
          <div className="lc-field"><label>Hosts</label>
            <input value={meta.hosts} onChange={(e) => setMeta((m) => ({ ...m, hosts: e.target.value }))} placeholder="Priya & Raj's families" />
          </div>
          <div className="lc-field"><label>Privacy</label>
            <select value={meta.privacy} onChange={(e) => setMeta((m) => ({ ...m, privacy: e.target.value }))}>
              <option value="public">Public — anyone can find it</option>
              <option value="unlisted">Unlisted — only people with the link</option>
              <option value="password">Password-protected</option>
            </select>
          </div>
        </div>

        <div className="lc-panel" style={{ marginBottom: 16 }}>
          <h3>Sections</h3>
          <Toggle label="Gallery" k="showGallery" meta={meta} setMeta={setMeta} />
          <Toggle label={labels.rsvp} k="showRSVP" meta={meta} setMeta={setMeta} />
          <Toggle label={labels.guestbook} k="showGuestbook" meta={meta} setMeta={setMeta} />
          <Toggle label="Countdown" k="showCountdown" meta={meta} setMeta={setMeta} />
          <Toggle label="Location / Map" k="showMap" meta={meta} setMeta={setMeta} />
        </div>

        <div className="lc-panel">
          <h3>Reorder memories</h3>
          <div className="lc-reorder-list">
            {images.map((im, i) => (
              <div className="lc-reorder-item" key={im.id}>
                <img src={im.url} alt="" />
                <span className="lc-ri-txt">{im.text || "(no caption)"}</span>
                <button className="lc-mini-btn" onClick={() => moveImage(im.id, -1)} disabled={i === 0}>↑</button>
                <button className="lc-mini-btn" onClick={() => moveImage(im.id, 1)} disabled={i === images.length - 1}>↓</button>
                <button className="lc-mini-btn" onClick={() => setModalImage({ ...im, isNew: false })}>✎</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="lc-device-toggle">
          {["mobile", "tablet", "desktop"].map((d) => (
            <button key={d} className={`lc-device-btn ${device === d ? "on" : ""}`} onClick={() => setDevice(d)}>
              {d === "mobile" ? "📱 Mobile" : d === "tablet" ? "💻 Tablet" : "🖥️ Desktop"}
            </button>
          ))}
        </div>
        <div className="lc-device-frame" style={{ maxWidth: deviceWidth }}>
          <div style={{ maxHeight: 560, overflowY: "auto" }}>
            <RenderTemplate templateId={templateId} meta={meta} images={images} labels={labels} />
          </div>
        </div>
        <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between" }}>
          <button className="lc-btn lc-btn-ghost" onClick={onBack}>← Back</button>
          <button className="lc-btn lc-btn-primary" disabled={publishing} onClick={onPublish}>
            {publishing ? "Publishing…" : "Publish site →"}
          </button>
        </div>
      </div>
    </div>
  );
}
