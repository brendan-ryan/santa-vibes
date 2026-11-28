import { join } from "path";

// Stored outside public/ because `next start` only serves public files that
// existed when the server started — new uploads would 404 until a restart.
export const UPLOAD_DIR = join(process.cwd(), "uploads");

export const UPLOAD_CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};
