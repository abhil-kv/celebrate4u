import { EVENT_TYPES } from "@/lib/constants";

export default function StepEventType({ eventType, setEventType, onNext }) {
  return (
    <div className="lc-card">
      <h2 className="lc-serif">What are we celebrating?</h2>
      <p className="lc-help">This shapes the language and templates you&apos;ll see next.</p>
      <div className="lc-type-grid">
        {EVENT_TYPES.map((t) => (
          <div
            key={t.id}
            className={`lc-type-card ${eventType === t.id ? "sel" : ""}`}
            onClick={() => setEventType(t.id)}
          >
            <span className="lc-type-emoji">{t.emoji}</span>
            <span className="lc-type-label">{t.label}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 30, display: "flex", justifyContent: "flex-end" }}>
        <button className="lc-btn lc-btn-primary" disabled={!eventType} onClick={onNext}>
          Continue →
        </button>
      </div>
    </div>
  );
}
