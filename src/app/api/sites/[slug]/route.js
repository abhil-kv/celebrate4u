import { NextResponse } from "next/server";
import { getSiteBySlug } from "@/lib/services/sites.service";

// GET /api/sites/:slug -> site document, or 404.
//
// The public [slug] page reads Firestore directly on the server (see
// src/app/[slug]/page.jsx) so this endpoint isn't on the hot path — it
// exists for parity with the spec and for any external client (e.g. a
// future mobile app) that wants a plain JSON read.
export async function GET(_request, { params }) {
  const site = await getSiteBySlug(params.slug);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }
  return NextResponse.json(site);
}
