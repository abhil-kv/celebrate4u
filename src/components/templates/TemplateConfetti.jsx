export default function TemplateConfetti({ meta, images, labels }) {
  return (
    <div className="tpl-body tpl-confetti">
      <div className="tc-hero">
        <h1>{meta.title || "Untitled Celebration"}</h1>
        {meta.date && <p>{meta.date}{meta.time ? ` · ${meta.time}` : ""}</p>}
        {meta.venue && <p>{meta.venue}</p>}
        {meta.hosts && <p>Hosted by {meta.hosts}</p>}
        {meta.showCountdown && meta.date && <span className="tc-count">Counting down to the big day</span>}
      </div>
      {meta.showGallery && (
        <div className="tc-grid">
          {images.map((im) => (
            <div className="tc-tile" key={im.id}>
              <img src={im.url || im.imageUrl} alt="" />
              {im.text && <p>{im.text}</p>}
            </div>
          ))}
        </div>
      )}
      {meta.showRSVP && (
        <div className="tc-section">
          <h3>{labels.rsvp}</h3>
          <button className="tc-btn" type="button">{labels.rsvpCta}</button>
        </div>
      )}
      {meta.showGuestbook && (
        <div className="tc-section">
          <h3>{labels.guestbook}</h3>
          <p style={{ color: "#7a6a55", fontSize: 13 }}>Be the first to leave a note.</p>
        </div>
      )}
      {meta.showMap && meta.venue && (
        <div className="tc-section">
          <h3>Getting there</h3>
          <p style={{ color: "#7a6a55", fontSize: 13 }}>{meta.venue}</p>
        </div>
      )}
    </div>
  );
}
