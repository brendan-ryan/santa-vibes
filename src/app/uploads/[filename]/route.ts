import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";
import { UPLOAD_DIR, UPLOAD_CONTENT_TYPES } from "@/lib/uploads";

// Upload filenames are always <uuid>.<ext>, which also rules out path traversal
const FILENAME_RE = /^[0-9a-f-]{36}\.(jpg|png|gif|webp)$/;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  const match = FILENAME_RE.exec(filename);
  if (!match) return new NextResponse("Not found", { status: 404 });

  try {
    const data = await readFile(join(/*turbopackIgnore: true*/ UPLOAD_DIR, filename));
    return new NextResponse(data, {
      headers: {
        "Content-Type": UPLOAD_CONTENT_TYPES[match[1]],
        // Filenames are unique per upload, so the content never changes
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
