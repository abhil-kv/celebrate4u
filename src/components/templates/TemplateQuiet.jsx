// High-contrast, low-motion template — the accessible option required by
// the spec's "ensure at least one high-contrast, low-motion template" note.
export default function TemplateQuiet({ meta, images, labels }) {
  return (
    <div className="tpl-body tpl-quiet">
      <div className="tq-hero">
        <h1>{meta.title || "Untitled Celebration"}</h1>
        <p>{[meta.date, meta.time, meta.venue].filter(Boolean).join(" · ")}</p>
        {meta.hosts && <p>Hosted by {meta.hosts}</p>}
      </div>
      {meta.showGallery && (
        <div className="tq-list">
          {images.map((im) => (
            <div className="tq-row" key={im.id}>
              <img src={im.url || im.imageUrl} alt="" />
              <p>{im.text}</p>
            </div>
          ))}
        </div>
      )}
      {meta.showRSVP && (
        <div className="tq-section">
          <button className="tq-btn" type="button">{labels.rsvpCta}</button>
        </div>
      )}
      {meta.showGuestbook && (
        <div className="tq-section">
          <p style={{ fontSize: 13 }}>{labels.guestbook} — leave a note below.</p>
        </div>
      )}
    </div>
  );
}
