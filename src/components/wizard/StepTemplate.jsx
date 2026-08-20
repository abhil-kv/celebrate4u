import { TEMPLATES } from "@/lib/constants";
import RenderTemplate from "@/components/templates/RenderTemplate";

export default function StepTemplate({ meta, images, labels, templateId, setTemplateId, onBack, onNext }) {
  const previewMeta = { ...meta, title: meta.title || "Your Celebration", showGallery: true, showRSVP: true, showGuestbook: false };
  const previewImages = images.slice(0, 4);

  return (
    <div className="lc-card">
      <h2 className="lc-serif">Pick a look</h2>
      <p className="lc-help">Previews use your actual photos and captions.</p>
      <div className="lc-tpl-grid">
        {TEMPLATES.map((t) => (
          <div key={t.id} className={`lc-tpl-card ${templateId === t.id ? "sel" : ""}`} onClick={() => setTemplateId(t.id)}>
            <div className="lc-tpl-preview">
              <div className="lc-tpl-preview-inner">
                <RenderTemplate templateId={t.id} meta={previewMeta} images={previewImages} labels={labels} />
              </div>
            </div>
            <div className="lc-tpl-meta">
              <h4>{t.name}</h4>
              <p>{t.desc}</p>
              {t.a11y && <span className="lc-tpl-badge">High contrast · low motion</span>}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 30, display: "flex", justifyContent: "space-between" }}>
        <button className="lc-btn lc-btn-ghost" onClick={onBack}>← Back</button>
        <button className="lc-btn lc-btn-primary" disabled={!templateId} onClick={onNext}>
          Continue →
        </button>
      </div>
    </div>
  );
}
