import { NextResponse } from "next/server";
import { uploadImage } from "@/lib/services/images.service";

// POST /api/upload-image  { dataUrl, ownerId } -> { id, imageUrl, thumbUrl }
export async function POST(request) {
  try {
    const body = await request.json();
    const result = await uploadImage(body);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
