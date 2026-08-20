import { NextResponse } from "next/server";
import { createSite } from "@/lib/services/sites.service";

// POST /api/publish-site  { eventType, templateId, meta, items, ownerId }
// -> { slug, url }
export async function POST(request) {
  try {
    const body = await request.json();
    const result = await createSite(body);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
