"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_META, labelsFor } from "@/lib/constants";
import { useAnonymousAuth } from "@/hooks/useAnonymousAuth";
import StepEventType from "./StepEventType";
import StepUpload from "./StepUpload";
import StepTemplate from "./StepTemplate";
import StepPreview from "./StepPreview";
import CaptionModal from "./CaptionModal";

const STEP_LABELS = ["Occasion", "Memories", "Look", "Preview & publish"];

export default function WizardShell() {
  const router = useRouter();
  const { uid, ready } = useAnonymousAuth();

  const [step, setStep] = useState(1);
  const [eventType, setEventType] = useState(null);
  const [images, setImages] = useState([]); // { id, url, imageUrl, thumbUrl, text, order }
  const [templateId, setTemplateId] = useState(null);
  const [meta, setMeta] = useState(DEFAULT_META);
  const [modalImage, setModalImage] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const labels = labelsFor(eventType);

  async function saveModalImage() {
    if (!modalImage) return;
    const existing = images.find((p) => p.id === modalImage.id);

    if (existing) {
      setImages((prev) => prev.map((p) => (p.id === modalImage.id ? { ...p, text: modalImage.text } : p)));
      setModalImage(null);
      return;
    }

    setUploading(true);
    try {
      const res = await fetch("/api/upload-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl: modalImage.url, ownerId: uid }),
      });
      if (!res.ok) throw new Error("upload failed");
      const { imageUrl, thumbUrl } = await res.json();
      setImages((prev) => [
        ...prev,
        { id: modalImage.id, url: imageUrl, thumbUrl, text: modalImage.text, order: prev.length },
      ]);
    } catch (err) {
      console.error(err);
      // Storage isn't reachable yet (e.g. Firebase env vars not filled in
      // during local dev) — fall back to the local preview so the rest of
      // the wizard stays usable. Swap this for a hard error once deployed.
      setImages((prev) => [
        ...prev,
        { id: modalImage.id, url: modalImage.url, thumbUrl: modalImage.url, text: modalImage.text, order: prev.length },
      ]);
    } finally {
      setUploading(false);
      setModalImage(null);
    }
  }

  async function publish() {
    setPublishing(true);
    try {
      const res = await fetch("/api/publish-site", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType,
          templateId,
          meta,
          items: images.map((im, i) => ({
            id: im.id, imageUrl: im.url, thumbUrl: im.thumbUrl || im.url, text: im.text, order: i,
          })),
          ownerId: uid,
        }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({}));
        throw new Error(error || "publish failed");
      }
      const { slug } = await res.json();
      router.push(`/${slug}`);
    } catch (err) {
      console.error(err);
      alert(`Couldn't publish yet: ${err.message}\n\nCheck that your Firebase env vars are set (see .env.local.example).`);
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="lc-wizard-wrap">
      <div className="lc-steps">
        {STEP_LABELS.map((label, i) => {
          const n = i + 1;
          return (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div className={`lc-step-dot ${step === n ? "active" : step > n ? "done" : ""}`}>
                {step > n ? "✓" : n} · {label}
              </div>
              {n < 4 && <div className="lc-step-line" />}
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <StepEventType eventType={eventType} setEventType={setEventType} onNext={() => setStep(2)} />
      )}
      {step === 2 && (
        <StepUpload
          images={images} setImages={setImages} setModalImage={setModalImage}
          onBack={() => setStep(1)} onNext={() => setStep(3)}
        />
      )}
      {step === 3 && (
        <StepTemplate
          meta={meta} images={images} labels={labels}
          templateId={templateId} setTemplateId={setTemplateId}
          onBack={() => setStep(2)} onNext={() => setStep(4)}
        />
      )}
      {step === 4 && (
        <StepPreview
          meta={meta} setMeta={setMeta} images={images} setImages={setImages}
          templateId={templateId} labels={labels} setModalImage={setModalImage}
          onBack={() => setStep(3)} onPublish={publish} publishing={publishing || !ready}
        />
      )}

      <CaptionModal
        eventType={eventType} modalImage={modalImage} setModalImage={setModalImage}
        onSave={saveModalImage}
      />
      {uploading && <div className="lc-uploading-toast">Saving photo…</div>}
    </div>
  );
}
