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

// Resolve Cloudinary credentials safely:
// Only use studio custom credentials when BOTH cloud name and upload preset are provided
// (prevents mismatched custom cloudName + default preset upload failures).
export function resolveCloudinaryTarget(studio = null) {
  const customCloud = studio?.cloudinaryCloudName?.trim() || "";
  const customPreset = studio?.cloudinaryUploadPreset?.trim() || "";
  if (customCloud && customPreset) {
    return { cloudName: customCloud, uploadPreset: customPreset, isCustom: true };
  }
  return {
    cloudName: DEFAULT_CLOUDINARY_CLOUD,
    uploadPreset: DEFAULT_CLOUDINARY_PRESET,
    isCustom: false,
  };
}

// Live Cloudinary connection verifier for Super Admin HQ
export async function testCloudinaryConfig(cloudName, uploadPreset) {
  const cleanCloud = (cloudName || "").trim();
  const cleanPreset = (uploadPreset || "").trim();
  if (!cleanCloud || !cleanPreset) {
    return { ok: false, error: "Dono Cloud Name aur Unsigned Upload Preset bharna zaroori hai." };
  }
  const tinyPng =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const form = new FormData();
    form.append("file", tinyPng);
    form.append("upload_preset", cleanPreset);
    form.append("folder", "shadisnap/connection-tests");
    form.append("public_id", `verify_${Date.now().toString(36)}`);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cleanCloud}/image/upload`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
    clearTimeout(timer);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: json?.error?.message || `Cloudinary rejected (${res.status}) — check Cloud Name & Unsigned Preset.`,
      };
    }
    return { ok: true, cloudName: cleanCloud, secureUrl: json.secure_url };
  } catch (err) {
    clearTimeout(timer);
    return { ok: false, error: err?.message || "Connection timed out — internet ya Cloud Name check karein." };
  }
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
  const { cloudName, uploadPreset } = resolveCloudinaryTarget(studio);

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
