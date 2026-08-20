"use client";

import { useRef, useState } from "react";
import { resizeImageFile } from "@/lib/resizeImage";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export default function StepUpload({ images, setImages, setModalImage, onBack, onNext }) {
  const [drag, setDrag] = useState(false);
  const fileInputRef = useRef(null);

  async function handleFiles(fileList) {
    const files = Array.from(fileList).slice(0, 1); // one at a time, per spec
    for (const file of files) {
      if (!file.type.startsWith("image/")) { alert("Please choose an image file."); continue; }
      if (file.size > 10 * 1024 * 1024) { alert("That image is over 10MB — try a smaller one."); continue; }
      const dataUrl = await resizeImageFile(file);
      setModalImage({ id: uid(), url: dataUrl, text: "", tone: "Heartfelt", keywords: "", isNew: true });
    }
  }

  function deleteImage(id) {
    setImages((prev) => prev.filter((p) => p.id !== id));
  }

  const count = images.length;
  let hint = "";
  if (count === 0) hint = "Start with your favorite one.";
  else if (count < 10) hint = "Sites with 15–25 photos tend to feel the most complete.";
  else if (count <= 30) hint = "That's a solid set — keep going or move on when ready.";
  else hint = "That's a lot of memories — consider trimming to your best 25 or so.";

  return (
    <div className="lc-card">
      <h2 className="lc-serif">Add your memories</h2>
      <p className="lc-help">One photo at a time — write a line for each, or let AI draft one.</p>

      <div
        className={`lc-drop ${drag ? "drag" : ""}`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
      >
        <div className="lc-drop-icon">📷</div>
        <h4>Drop a photo here, or click to choose one</h4>
        <p>JPG, PNG, WEBP or HEIC · up to 10MB</p>
        <input
          ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }}
          onChange={(e) => { if (e.target.files?.length) handleFiles(e.target.files); e.target.value = ""; }}
        />
      </div>

      <div className="lc-counter-row">
        <span className="lc-counter">{count} {count === 1 ? "memory" : "memories"} added</span>
        <span className="lc-soft-hint">{hint}</span>
      </div>

      {images.length > 0 && (
        <div className="lc-thumb-grid">
          {images.map((im) => (
            <div className="lc-thumb" key={im.id} onClick={() => setModalImage({ ...im, isNew: false })}>
              <img src={im.url} alt="" />
              {im.text && <div className="lc-thumb-txt">{im.text}</div>}
              <button className="lc-thumb-x" onClick={(e) => { e.stopPropagation(); deleteImage(im.id); }}>×</button>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 30, display: "flex", justifyContent: "space-between" }}>
        <button className="lc-btn lc-btn-ghost" onClick={onBack}>← Back</button>
        <button className="lc-btn lc-btn-primary" disabled={images.length === 0} onClick={onNext}>
          Continue →
        </button>
      </div>
    </div>
  );
}
