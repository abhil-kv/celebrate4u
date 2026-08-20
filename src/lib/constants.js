// Shared, framework-agnostic constants. Safe to import from client
// components, API routes, or (later) an Express app.

export const EVENT_TYPES = [
  { id: "wedding", label: "Wedding", emoji: "💍" },
  { id: "birthday", label: "Birthday", emoji: "🎂" },
  { id: "engagement", label: "Engagement", emoji: "💐" },
  { id: "babyshower", label: "Baby Shower", emoji: "🍼" },
  { id: "anniversary", label: "Anniversary", emoji: "🥂" },
  { id: "graduation", label: "Graduation", emoji: "🎓" },
  { id: "retirement", label: "Retirement", emoji: "🧭" },
  { id: "housewarming", label: "Housewarming", emoji: "🏡" },
  { id: "farewell", label: "Farewell", emoji: "🧳" },
  { id: "reunion", label: "Reunion", emoji: "🤝" },
  { id: "memorial", label: "Memorial / Tribute", emoji: "🕊️" },
  { id: "festival", label: "Festival / Holiday", emoji: "🎊" },
  { id: "custom", label: "Custom / Other", emoji: "✨" },
];

export const TEMPLATES = [
  { id: "confetti", name: "Confetti Grid", desc: "Bright grid gallery, playful and fast to scan.", a11y: false },
  { id: "scroll", name: "Story Scroll", desc: "Scrapbook timeline that unfolds memory by memory.", a11y: false },
  { id: "quiet", name: "Quiet Frame", desc: "High-contrast, low-motion. Built to be easy to read.", a11y: true },
];

export const TONES = ["Heartfelt", "Funny", "Formal", "Short & Sweet"];

export function labelsFor(eventType) {
  if (eventType === "memorial") {
    return { rsvp: "Leave a Wish", rsvpCta: "Leave a wish", guestbook: "Wishes Wall", story: "In Memory" };
  }
  return { rsvp: "RSVP", rsvpCta: "RSVP now", guestbook: "Guestbook", story: "Our Story" };
}

export const DEFAULT_META = {
  title: "",
  date: "",
  time: "",
  venue: "",
  mapUrl: "",
  hosts: "",
  showGallery: true,
  showRSVP: true,
  showCountdown: false,
  showGuestbook: true,
  showMap: false,
  privacy: "unlisted", // "public" | "unlisted" | "password"
};
