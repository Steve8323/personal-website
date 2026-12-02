import { put } from "@vercel/blob";
import { guardAdminApi } from "@/lib/auth";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

type DetectedImage = {
  mime: string;
  ext: string;
};

/**
 * Verify raster image magic bytes server-side.
 * Intentionally excludes image/svg+xml to prevent stored XSS via uploaded SVGs,
 * and never trusts client-supplied filename extensions or MIME headers alone.
 */
function detectRasterImage(bytes: Uint8Array): DetectedImage | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: ".png" };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: ".jpg" };
  }

  // GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { mime: "image/gif", ext: ".gif" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: ".webp" };
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70 &&
    bytes[8] === 0x61 &&
    bytes[9] === 0x76 &&
    bytes[10] === 0x69 &&
    (bytes[11] === 0x66 || bytes[11] === 0x73)
  ) {
    return { mime: "image/avif", ext: ".avif" };
  }

  return null;
}

export async function POST(request: Request) {
  const denied = await guardAdminApi(request);
  if (denied) return denied;

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json(
      { error: "Image storage isn't configured." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json(
      { error: "Expected multipart form data." },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Missing file." }, { status: 400 });
  }
  if (file.size === 0) {
    return Response.json({ error: "Empty file." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json(
      { error: "Image is too large (max 10 MB)." },
      { status: 413 },
    );
  }

  const buf = new Uint8Array(await file.arrayBuffer());
  const detected = detectRasterImage(buf);
  if (!detected) {
    return Response.json(
      {
        error:
          "Unsupported image format. Only PNG, JPEG, GIF, WebP, and AVIF are allowed.",
      },
      { status: 415 },
    );
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const rand = crypto.randomUUID().slice(0, 12);
  const pathname = `blog/${stamp}-${rand}${detected.ext}`;

  try {
    const blob = await put(pathname, Buffer.from(buf), {
      access: "public",
      contentType: detected.mime,
    });
    return Response.json(
      { url: blob.url },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("Blob upload failed:", err);
    return Response.json({ error: "Upload failed." }, { status: 500 });
  }
}
