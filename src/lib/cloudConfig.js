import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || "";
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  "";

export const DEFAULT_CLOUDINARY_CLOUD =
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() || "";
export const DEFAULT_CLOUDINARY_PRESET =
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim() || "";

export const isCloudEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const supabase = isCloudEnabled
  ? createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Uploads compressed HD image (binary Blob OR dataUrl) to Cloudinary with 25s timeout + 2 auto-retries!
// Binary Blob upload is ~33% smaller & much faster on mobile 4G and 900-photo PC batches.
export async function uploadImageToCloudinary(
  fileOrDataUrl,
  fileName,
  studio = null,
  weddingId = "general",
  { timeoutMs = 25000, maxRetries = 2 } = {}
) {
  const cloudName = studio?.cloudinaryCloudName?.trim() || DEFAULT_CLOUDINARY_CLOUD;
  const uploadPreset = studio?.cloudinaryUploadPreset?.trim() || DEFAULT_CLOUDINARY_PRESET;

  if (!cloudName || !uploadPreset) {
    // Fallback to local dataUrl if Cloudinary keys not configured yet
    if (fileOrDataUrl instanceof Blob) {
      return blobToDataUrl(fileOrDataUrl);
    }
    return fileOrDataUrl;
  }

  const cleanName = (fileName || "photo")
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 60);

  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const form = new FormData();
      if (fileOrDataUrl instanceof Blob) {
        form.append("file", fileOrDataUrl, `${cleanName}.jpg`);
      } else {
        form.append("file", fileOrDataUrl);
      }
      form.append("upload_preset", uploadPreset);
      form.append("folder", `shadisnap/${studio?.id || "default"}/${weddingId}`);
      form.append(
        "public_id",
        `${cleanName}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`
      );

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: form,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Cloudinary upload failed (${res.status}): ${errText}`);
      }

      const json = await res.json();
      return json.secure_url;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
      }
    }
  }

  throw lastError || new Error("Cloudinary upload timed out after retries");
}
