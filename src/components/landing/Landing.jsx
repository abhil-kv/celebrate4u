import Link from "next/link";

const FEATURES = [
  ["🔗", "A link of your own", "your-name.letscelebrate.app — nothing to configure."],
  ["🖼️", "Photo + story gallery", "Every image gets its own line of memory beneath it."],
  ["✅", "RSVP, built in", "Guests reply straight from the page. No spreadsheet."],
  ["⏳", "Countdown or thank-you", "Switches itself over the moment the date passes."],
  ["🎨", "A few real templates", "Not fifty options you'll never look at — three, done well."],
  ["📱", "Made for the phone it'll be opened on", "Most guests tap the link from a message, not a desktop."],
];

const HOW = [
  ["01", "Choose the occasion", "Wedding, birthday, memorial, farewell — the page adapts its language to fit."],
  ["02", "Add your memories", "Upload photos one at a time and write (or ask AI to draft) a line for each."],
  ["03", "Share the link", "Publish to a unique URL and send it — no hosting, no code."],
];

const PROOF_SEEDS = [
  { type: "Wedding", title: "Priya & Raj", grad: "linear-gradient(160deg,#d9506b,#8a2f47)" },
  { type: "Birthday", title: "Turning 30, Loudly", grad: "linear-gradient(160deg,#e8a33d,#a9631b)" },
  { type: "Memorial", title: "In Memory of Nana", grad: "linear-gradient(160deg,#5f8f6e,#2e4a37)" },
  { type: "Farewell", title: "Off to Lisbon", grad: "linear-gradient(160deg,#4a6fa5,#243a5e)" },
];

export default function Landing() {
  return (
    <>
      <div className="lc-hero">
        <div className="lc-eyebrow">One link, every occasion</div>
        <h1 className="lc-serif">
          Turn your photos into <em>a website worth opening twice.</em>
        </h1>
        <p className="lc-sub">
          Upload the photos that matter, write a line under each one, pick a look — and share
          a page your people will actually want to click.
        </p>
        <div className="lc-hero-ctas">
          <Link href="/create" className="lc-btn lc-btn-primary">Let&apos;s Celebrate →</Link>
          <a href="#lc-how" className="lc-btn lc-btn-ghost">See how it works</a>
        </div>
      </div>

      <div className="lc-strip">
        <div className="lc-feat-grid">
          {FEATURES.map(([icon, h, p]) => (
            <div className="lc-feat" key={h}>
              <span className="lc-feat-icon">{icon}</span>
              <h4>{h}</h4>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lc-how" id="lc-how">
        <h2 className="lc-serif" style={{ textAlign: "center" }}>How it works</h2>
        <div className="lc-how-row">
          {HOW.map(([n, h, p]) => (
            <div className="lc-how-step" key={n}>
              <div className="lc-how-num">{n}</div>
              <h4>{h}</h4>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lc-proof">
        <h3 className="lc-serif">Recently celebrated</h3>
        <p className="lc-proof-sub">A few of the occasions people have built here</p>
        <div className="lc-proof-row">
          {PROOF_SEEDS.map((p) => (
            <div className="lc-proof-card" style={{ background: p.grad }} key={p.title}>
              <span className="lc-tag">{p.type}</span>
              <h5 className="lc-serif">{p.title}</h5>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
