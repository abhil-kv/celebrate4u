export default function TemplateScroll({ meta, images, labels }) {
  return (
    <div className="tpl-body tpl-scroll">
      <div className="ts-hero">
        <h1>{meta.title || "Untitled Celebration"}</h1>
        <p>{[meta.date, meta.time, meta.venue].filter(Boolean).join(" · ")}</p>
        {meta.hosts && <p>Hosted by {meta.hosts}</p>}
      </div>
      {meta.showGallery && (
        <div className="ts-line">
          <h3 style={{ fontFamily: "Fraunces, serif", fontSize: 20, marginBottom: 20 }}>{labels.story}</h3>
          {images.map((im) => (
            <div className="ts-item" key={im.id}>
              <div className="ts-dot" />
              <img src={im.url || im.imageUrl} alt="" />
              <p>{im.text}</p>
            </div>
          ))}
        </div>
      )}
      {meta.showRSVP && (
        <div className="ts-section">
          <button className="ts-btn" type="button">{labels.rsvpCta}</button>
        </div>
      )}
      {meta.showGuestbook && (
        <div className="ts-section">
          <p style={{ color: "#c8b6c3", fontSize: 13 }}>{labels.guestbook} — leave a note below.</p>
        </div>
      )}
    </div>
  );
}
