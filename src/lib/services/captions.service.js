// Server-side only — calls the Anthropic API to draft a caption. Never
// call this from the client; the API key must stay server-side.
import { EVENT_TYPES } from "@/lib/constants";

export async function generateCaption({ eventType, tone, keywords }) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    const err = new Error("ANTHROPIC_API_KEY is not set");
    err.status = 500;
    throw err;
  }

  const eventLabel = EVENT_TYPES.find((e) => e.id === eventType)?.label || "celebration";
  const system =
    "You write short, warm captions for a personalized celebration website. " +
    "Respond with ONLY the caption text (1-2 sentences, under 30 words), " +
    "no quotation marks, no preamble, no labels.";
  const userMsg =
    `Event type: ${eventLabel}. Tone: ${tone || "Heartfelt"}. ` +
    `Context/keywords about this specific photo: ${keywords || "none provided, keep it general but warm"}. ` +
    "Write one short caption/memory line for this photo.";

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      // Check docs.claude.com/en/docs/about-claude/models for the latest model id.
      model: "claude-sonnet-5",
      max_tokens: 120,
      system,
      messages: [{ role: "user", content: userMsg }],
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    const err = new Error(`Anthropic API error (${res.status}): ${detail}`);
    err.status = 502;
    throw err;
  }

  const data = await res.json();
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join(" ")
    .trim();

  return text.replace(/^["']|["']$/g, "");
}
