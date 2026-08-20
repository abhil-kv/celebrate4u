import { NextResponse } from "next/server";
import { generateCaption } from "@/lib/services/captions.service";

// POST /api/generate-caption  { eventType, tone, keywords } -> { text }
//
// Migration note: in Express this becomes
//   router.post("/api/generate-caption", async (req, res) => { ... })
// with the exact same call to generateCaption(req.body).
export async function POST(request) {
  try {
    const body = await request.json();
    const text = await generateCaption(body);
    return NextResponse.json({ text });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
