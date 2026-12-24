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

export async function uploadImageToCloudinary(dataUrl, fileName, studio = null, weddingId = "general") {
  const cloudName = studio?.cloudinaryCloudName?.trim() || DEFAULT_CLOUDINARY_CLOUD;
  const uploadPreset = studio?.cloudinaryUploadPreset?.trim() || DEFAULT_CLOUDINARY_PRESET;

  if (!cloudName || !uploadPreset) return dataUrl;

  const form = new FormData();
  form.append("file", dataUrl);
  form.append("upload_preset", uploadPreset);
  form.append("folder", `shadisnap/${studio?.id || "default"}/${weddingId}`);
  const cleanName = (fileName || "photo").replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
  form.append("public_id", `${cleanName}_${Date.now().toString(36)}`);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) throw new Error(`Cloudinary upload failed: ${await res.text()}`);
  const json = await res.json();
  return json.secure_url;
}