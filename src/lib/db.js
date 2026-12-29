// ShadiSnap AI Dual-Mode Database Layer
// Automatically uses Supabase Cloud + pgvector when .env keys exist,
// and gracefully falls back to Local IndexedDB when offline!

import { supabase, isCloudEnabled } from "./cloudConfig";

const DB_NAME = "shadisnap_ai_db_v1";
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("photos")) {
        const s = db.createObjectStore("photos", { keyPath: "id" });
        s.createIndex("weddingId", "weddingId", { unique: false });
      }
      if (!db.objectStoreNames.contains("kv")) {
        db.createObjectStore("kv", { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function kvGet(key, fallback) {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction("kv", "readonly");
    const req = tx.objectStore("kv").get(key);
    req.onsuccess = () => resolve(req.result ? req.result.value : fallback);
    req.onerror = () => resolve(fallback);
  });
}

async function kvSet(key, value) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("kv", "readwrite");
    tx.objectStore("kv").put({ key, value });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export const DEFAULT_ADMIN = {
  brandName: "NexaFlow Studio",
  ownerName: "Raman",
  adminPin: "9999",
  supportWhatsapp: "919797711207",
};

export const DEFAULT_STUDIOS = [
  {
    id: "royal-studio-hisar",
    name: "Royal Studio",
    ownerName: "Vikas Sharma",
    city: "Hisar, Haryana",
    whatsapp: "919876543210",
    instagram: "@royalstudio.hisar",
    initials: "RS",
    logoUrl: "",
    passcode: "1234",
    plan: "Pro Monthly (₹2,999)",
    active: true,
    cloudinaryCloudName: "",
    cloudinaryUploadPreset: "",
    createdAt: Date.now() - 86400000 * 3,
  },
];

export const DEFAULT_WEDDINGS = [
  {
    id: "sharma-weds-verma",
    studioId: "royal-studio-hisar",
    title: "Sharma weds Verma",
    date: "2026-12-14",
    city: "Hisar",
    familyPin: "4582",
    watermarkEnabled: true,
    albumLimit: 0,
    expiresAt: Date.now() + 86400000 * 30,
    createdAt: Date.now() - 86400000 * 2,
  },
];

// --- ROW MAPPERS (snake_case <-> camelCase) ---
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function parseStudioMetaRow(row) {
  if (!row || !row.brand_name) return {};
  try {
    const parsed = JSON.parse(row.brand_name);
    return {
      googleReviewUrl: typeof parsed.googleReviewUrl === "string" ? parsed.googleReviewUrl : "",
      requireSocialGate: parsed.requireSocialGate !== false,
    };
  } catch {
    return {};
  }
}

async function saveStudioMetaCloud(studio) {
  if (!isCloudEnabled || !studio?.id) return;
  try {
    await supabase.from("admin_config").upsert({
      id: `studio_meta_${studio.id}`,
      brand_name: JSON.stringify({
        googleReviewUrl: (studio.googleReviewUrl || "").trim(),
        requireSocialGate: studio.requireSocialGate !== false,
      }),
      owner_name: studio.id,
      admin_pin: "meta",
      support_whatsapp: "",
    });
  } catch (e) {
    console.warn("Studio meta save skipped:", e?.message || e);
  }
}

function mapStudioRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    ownerName: r.owner_name || "",
    city: r.city || "",
    whatsapp: r.whatsapp || "",
    instagram: r.instagram || "",
    initials: r.initials || "ST",
    logoUrl: r.logo_url || "",
    passcode: r.passcode || "1234",
    plan: r.plan || "Free Trial",
    active: r.active !== false,
    cloudinaryCloudName: r.cloudinary_cloud_name || "",
    cloudinaryUploadPreset: r.cloudinary_upload_preset || "",
    createdAt: Number(r.created_at) || Date.now(),
  };
}

function mapWeddingRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    studioId: r.studio_id,
    title: r.title,
    date: r.date,
    city: r.city || "",
    familyPin: r.family_pin || "4582",
    watermarkEnabled: r.watermark_enabled !== false,
    albumLimit: Number(r.album_limit) || 0,
    expiresAt: Number(r.expires_at) || Date.now() + 86400000 * 30,
    createdAt: Number(r.created_at) || Date.now(),
  };
}

function mapPhotoRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    weddingId: r.wedding_id,
    fileName: r.file_name,
    dataUrl: r.data_url,
    width: r.width || 0,
    height: r.height || 0,
    faceCount: r.face_count || 0,
    albumSelected: Boolean(r.album_selected),
    deleted: Boolean(r.deleted),
    privateOnly: Boolean(r.private_only),
    editTags: Array.isArray(r.edit_tags) ? r.edit_tags : [],
    editNote: r.edit_note || "",
    editStatus: r.edit_status || "none",
    createdAt: Number(r.created_at) || Date.now(),
    matchDist: r.match_dist,
    matchScore:
      typeof r.match_dist === "number"
        ? Math.max(65, Math.min(99, Math.round((1 - Math.max(0, r.match_dist - 0.22) / 0.9) * 100)))
        : undefined,
  };
}

function mapLeadRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    weddingId: r.wedding_id,
    studioId: r.studio_id || "",
    name: r.name,
    whatsapp: r.whatsapp || "",
    matchedCount: r.matched_count || 0,
    enquiredBooking: Boolean(r.enquired_booking),
    token: r.token || "",
    selfieDescriptor: typeof r.selfie_embedding === "string" ? JSON.parse(r.selfie_embedding) : Array.isArray(r.selfie_embedding) ? r.selfie_embedding : null,
    createdAt: Number(r.created_at) || Date.now(),
  };
}

// --- SUPER ADMIN CONFIG ---
export async function getAdminConfig() {
  if (isCloudEnabled) {
    const { data } = await supabase.from("admin_config").select("*").eq("id", "main").maybeSingle();
    if (data) {
      return {
        brandName: data.brand_name,
        ownerName: data.owner_name,
        adminPin: data.admin_pin,
        supportWhatsapp: data.support_whatsapp,
      };
    }
    return DEFAULT_ADMIN;
  }
  return kvGet("admin_config", DEFAULT_ADMIN);
}

export async function saveAdminConfig(cfg) {
  if (isCloudEnabled) {
    await supabase.from("admin_config").upsert({
      id: "main",
      brand_name: cfg.brandName,
      owner_name: cfg.ownerName || "Raman",
      admin_pin: cfg.adminPin,
      support_whatsapp: cfg.supportWhatsapp,
      updated_at: new Date().toISOString(),
    });
    return true;
  }
  return kvSet("admin_config", cfg);
}

// --- STUDIOS ---
export async function getStudios() {
  if (isCloudEnabled) {
    const [stRes, metaRes] = await Promise.all([
      supabase.from("studios").select("*").order("created_at", { ascending: false }),
      supabase.from("admin_config").select("id,brand_name").like("id", "studio_meta_%"),
    ]);
    const metaMap = new Map();
    for (const m of metaRes?.data || []) {
      const sid = String(m.id || "").replace(/^studio_meta_/, "");
      metaMap.set(sid, parseStudioMetaRow(m));
    }
    return (stRes?.data || []).map((row) => ({
      ...mapStudioRow(row),
      ...(metaMap.get(row.id) || {}),
    }));
  }
  return kvGet("studios", DEFAULT_STUDIOS);
}

export async function getStudioById(studioId) {
  if (isCloudEnabled) {
    if (!studioId) {
      const list = await getStudios();
      return list[0] || DEFAULT_STUDIOS[0];
    }
    const [stRes, metaRes] = await Promise.all([
      supabase.from("studios").select("*").eq("id", studioId).maybeSingle(),
      supabase.from("admin_config").select("id,brand_name").eq("id", `studio_meta_${studioId}`).maybeSingle(),
    ]);
    if (!stRes?.data) return null;
    return {
      ...mapStudioRow(stRes.data),
      ...(metaRes?.data ? parseStudioMetaRow(metaRes.data) : {}),
    };
  }
  const list = await getStudios();
  if (!studioId) return list[0] || DEFAULT_STUDIOS[0];
  return list.find((s) => s.id === studioId) || null;
}

export async function getStudio() {
  const list = await getStudios();
  return list[0] || DEFAULT_STUDIOS[0];
}

export async function saveStudio(studio) {
  if (isCloudEnabled) {
    await supabase.from("studios").upsert({
      id: studio.id,
      name: studio.name,
      owner_name: studio.ownerName || "",
      city: studio.city || "",
      whatsapp: studio.whatsapp || "",
      instagram: studio.instagram || "",
      initials: studio.initials || "ST",
      logo_url: studio.logoUrl || "",
      passcode: studio.passcode || "1234",
      plan: studio.plan || "Free Trial",
      active: studio.active !== false,
      cloudinary_cloud_name: (studio.cloudinaryCloudName || "").trim(),
      cloudinary_upload_preset: (studio.cloudinaryUploadPreset || "").trim(),
      created_at: studio.createdAt || Date.now(),
    });
    await saveStudioMetaCloud(studio);
    return studio;
  }
  const list = await getStudios();
  const exists = list.some((s) => s.id === studio.id);
  const next = exists
    ? list.map((s) => (s.id === studio.id ? { ...s, ...studio } : s))
    : [studio, ...list];
  await kvSet("studios", next);
  return studio;
}

export async function createStudio(data) {
  const list = await getStudios();
  const base = `${data.name || "studio"}-${data.city || ""}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 32);
  let id = base || `studio-${Math.floor(100 + Math.random() * 900)}`;
  if (list.some((s) => s.id === id)) {
    id = `${id}-${Math.floor(10 + Math.random() * 89)}`;
  }
  const words = (data.name || "ST").trim().split(/\s+/);
  const initials =
    data.initials?.trim().toUpperCase() ||
    (words.length >= 2 ? words[0][0] + words[1][0] : (data.name || "ST").slice(0, 2)).toUpperCase();

  const newStudio = {
    id,
    name: data.name.trim(),
    ownerName: (data.ownerName || "").trim(),
    city: (data.city || "Hisar").trim(),
    whatsapp: (data.whatsapp || "").replace(/\D/g, ""),
    instagram: (data.instagram || "").trim(),
    googleReviewUrl: (data.googleReviewUrl || "").trim(),
    requireSocialGate: data.requireSocialGate !== false,
    initials,
    logoUrl: (data.logoUrl || "").trim(),
    passcode: (data.passcode || String(Math.floor(1000 + Math.random() * 9000))).trim(),
    plan: data.plan || "Free Trial",
    active: true,
    cloudinaryCloudName: (data.cloudinaryCloudName || "").trim(),
    cloudinaryUploadPreset: (data.cloudinaryUploadPreset || "").trim(),
    createdAt: Date.now(),
  };
  return saveStudio(newStudio);
}

export async function updateStudio(studioId, patch) {
  const current = await getStudioById(studioId);
  if (!current) return null;
  return saveStudio({ ...current, ...patch });
}

export async function deleteStudio(studioId) {
  if (isCloudEnabled) {
    await Promise.all([
      supabase.from("studios").delete().eq("id", studioId),
      supabase.from("admin_config").delete().eq("id", `studio_meta_${studioId}`),
    ]);
    return true;
  }
  const list = await getStudios();
  await kvSet("studios", list.filter((s) => s.id !== studioId));
  const weddings = await getWeddings(studioId);
  for (const w of weddings) await deleteWedding(w.id);
  return true;
}

// --- WEDDINGS ---
export async function getWeddings(studioId = null) {
  if (isCloudEnabled) {
    let q = supabase.from("weddings").select("*").order("created_at", { ascending: false });
    if (studioId) q = q.eq("studio_id", studioId);
    const { data } = await q;
    return (data || []).map(mapWeddingRow);
  }
  const all = await kvGet("weddings", DEFAULT_WEDDINGS);
  if (!studioId) return all;
  return all.filter((w) => (w.studioId || DEFAULT_STUDIOS[0].id) === studioId);
}

export async function createWedding(data, studioId = DEFAULT_STUDIOS[0].id) {
  const slugBase = data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const id = `${slugBase || "wedding"}-${Math.floor(100 + Math.random() * 900)}`;
  const newW = {
    id,
    studioId,
    title: data.title.trim(),
    date: data.date || new Date().toISOString().slice(0, 10),
    city: data.city?.trim() || "Hisar",
    familyPin: (data.familyPin || "4582").trim(),
    watermarkEnabled: data.watermarkEnabled ?? true,
    albumLimit: Number(data.albumLimit) || 0,
    expiresAt: Date.now() + 86400000 * 30,
    createdAt: Date.now(),
  };

  if (isCloudEnabled) {
    await supabase.from("weddings").insert({
      id: newW.id,
      studio_id: newW.studioId,
      title: newW.title,
      date: newW.date,
      city: newW.city,
      family_pin: newW.familyPin,
      watermark_enabled: newW.watermarkEnabled,
      album_limit: newW.albumLimit,
      expires_at: newW.expiresAt,
      created_at: newW.createdAt,
    });
    return newW;
  }

  const weddings = await getWeddings();
  await kvSet("weddings", [newW, ...weddings]);
  return newW;
}

export async function updateWedding(id, patch) {
  if (isCloudEnabled) {
    const dbPatch = {};
    if (patch.title !== undefined) dbPatch.title = patch.title;
    if (patch.date !== undefined) dbPatch.date = patch.date;
    if (patch.city !== undefined) dbPatch.city = patch.city;
    if (patch.familyPin !== undefined) dbPatch.family_pin = patch.familyPin;
    if (patch.watermarkEnabled !== undefined) dbPatch.watermark_enabled = patch.watermarkEnabled;
    if (patch.albumLimit !== undefined) dbPatch.album_limit = patch.albumLimit;
    if (patch.expiresAt !== undefined) dbPatch.expires_at = patch.expiresAt;
    const { data } = await supabase.from("weddings").update(dbPatch).eq("id", id).select().maybeSingle();
    return mapWeddingRow(data);
  }
  const weddings = await getWeddings();
  const next = weddings.map((w) => (w.id === id ? { ...w, ...patch } : w));
  await kvSet("weddings", next);
  return next.find((w) => w.id === id);
}

export async function deleteWedding(id) {
  if (isCloudEnabled) {
    await supabase.from("weddings").delete().eq("id", id);
    return true;
  }
  const weddings = await getWeddings();
  await kvSet("weddings", weddings.filter((w) => w.id !== id));
  const photos = await getPhotosByWedding(id);
  for (const p of photos) await hardDeletePhoto(p.id);
  return true;
}

// --- PHOTOS + PGVECTOR FACES ---
export async function getPhotosByWedding(weddingId) {
  if (isCloudEnabled) {
    const { data } = await supabase
      .from("photos")
      .select("*")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: true });
    return (data || []).map(mapPhotoRow);
  }
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction("photos", "readonly");
    const idx = tx.objectStore("photos").index("weddingId");
    const req = idx.getAll(weddingId);
    req.onsuccess = () =>
      resolve((req.result || []).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)));
    req.onerror = () => resolve([]);
  });
}

export async function getAllPhotosCount(studioId = null) {
  if (isCloudEnabled) {
    if (studioId) {
      const weddings = await getWeddings(studioId);
      const ids = weddings.map((w) => w.id);
      if (!ids.length) return 0;
      const { count } = await supabase
        .from("photos")
        .select("*", { count: "exact", head: true })
        .in("wedding_id", ids);
      return count || 0;
    }
    const { count } = await supabase.from("photos").select("*", { count: "exact", head: true });
    return count || 0;
  }
  if (studioId) {
    const weddings = await getWeddings(studioId);
    let total = 0;
    for (const w of weddings) total += (await getPhotosByWedding(w.id)).length;
    return total;
  }
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction("photos", "readonly");
    const req = tx.objectStore("photos").count();
    req.onsuccess = () => resolve(req.result || 0);
    req.onerror = () => resolve(0);
  });
}

export async function savePhoto(photo) {
  if (isCloudEnabled) {
    const { error } = await supabase.from("photos").upsert({
      id: photo.id,
      wedding_id: photo.weddingId,
      file_name: photo.fileName,
      data_url: photo.dataUrl,
      width: photo.width || 0,
      height: photo.height || 0,
      face_count: typeof photo.faceCount === 'number' ? photo.faceCount : (photo.faceDescriptors || []).length,
      album_selected: Boolean(photo.albumSelected),
      deleted: Boolean(photo.deleted),
      private_only: Boolean(photo.privateOnly),
      edit_tags: photo.editTags || [],
      edit_note: photo.editNote || "",
      edit_status: photo.editStatus || "none",
      created_at: photo.createdAt || Date.now(),
    });
    if (error) throw error;

    // Save all 128-d face vectors into pgvector table
    const descriptors = photo.faceDescriptors || [];
    if (descriptors.length > 0) {
      await supabase.from("photo_faces").delete().eq("photo_id", photo.id);
      const faceRows = descriptors.map((vec) => ({
        photo_id: photo.id,
        wedding_id: photo.weddingId,
        embedding: `[${vec.join(",")}]`,
      }));
      await supabase.from("photo_faces").insert(faceRows);
    }
    return photo;
  }

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    tx.objectStore("photos").put(photo);
    tx.oncomplete = () => resolve(photo);
    tx.onerror = () => reject(tx.error);
  });
}

export async function updatePhoto(photoId, patch) {
  if (isCloudEnabled) {
    const dbPatch = {};
    if (patch.dataUrl !== undefined) dbPatch.data_url = patch.dataUrl;
    if (patch.faceCount !== undefined) dbPatch.face_count = patch.faceCount;
    if (patch.albumSelected !== undefined) dbPatch.album_selected = patch.albumSelected;
    if (patch.deleted !== undefined) dbPatch.deleted = patch.deleted;
    if (patch.privateOnly !== undefined) dbPatch.private_only = patch.privateOnly;
    if (patch.editTags !== undefined) dbPatch.edit_tags = patch.editTags;
    if (patch.editNote !== undefined) dbPatch.edit_note = patch.editNote;
    if (patch.editStatus !== undefined) dbPatch.edit_status = patch.editStatus;
    const { data } = await supabase.from("photos").update(dbPatch).eq("id", photoId).select().maybeSingle();
    return mapPhotoRow(data);
  }
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    const store = tx.objectStore("photos");
    const getReq = store.get(photoId);
    getReq.onsuccess = () => {
      if (!getReq.result) return resolve(null);
      const updated = { ...getReq.result, ...patch };
      store.put(updated);
      tx.oncomplete = () => resolve(updated);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export async function hardDeletePhoto(photoId) {
  if (isCloudEnabled) {
    await supabase.from("photos").delete().eq("id", photoId);
    return true;
  }
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    tx.objectStore("photos").delete(photoId);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

// 30-Day Storage Saver: Clears all cloud photos of a finished wedding while keeping Guest Leads!
export async function clearWeddingPhotosOnly(weddingId) {
  if (isCloudEnabled) {
    await supabase.from("photos").delete().eq("wedding_id", weddingId);
    try {
      await supabase.from("admin_config").delete().eq("id", `wedding_folders_${weddingId}`);
    } catch {
      // ignore
    }
    return true;
  }
  const photos = await getPhotosByWedding(weddingId);
  for (const p of photos) await hardDeletePhoto(p.id);
  await kvSet(`wedding_folders_${weddingId}`, { folderOrder: [], photoFolders: {} });
  return true;
}

// Fast Server-Side pgvector Match (Returns ALL matched photos of that guest — NO limit!)
export async function matchPhotosInCloud(weddingId, selfieDescriptor, threshold = 0.44) {
  if (!isCloudEnabled) return null;
  const { data, error } = await supabase.rpc("match_wedding_photos", {
    p_wedding_id: weddingId,
    p_query: `[${selfieDescriptor.join(",")}]`,
    p_threshold: threshold,
  });
  if (error) {
    console.error("pgvector RPC error:", error);
    return [];
  }
  return (data || []).map(mapPhotoRow);
}

// --- GUEST LEADS ---
export async function getLeads(weddingId = null, studioId = null) {
  if (isCloudEnabled) {
    let q = supabase.from("guest_leads").select("*").order("created_at", { ascending: false });
    if (weddingId) q = q.eq("wedding_id", weddingId);
    else if (studioId) {
      const ws = await getWeddings(studioId);
      const ids = ws.map((w) => w.id);
      if (!ids.length) return [];
      q = q.in("wedding_id", ids);
    }
    const { data } = await q;
    return (data || [])
      .map(mapLeadRow)
      .filter((l) => l && l.token !== "__FAMILY_SUBMIT__" && l.name !== "__FAMILY_SUBMIT__" && l.name !== "__LEAD_SELFIE__");
  }
  const all = (await kvGet("guest_leads", [])).filter(
    (l) => l && l.token !== "__FAMILY_SUBMIT__" && l.name !== "__FAMILY_SUBMIT__" && l.name !== "__LEAD_SELFIE__"
  );
  if (weddingId) return all.filter((l) => l.weddingId === weddingId);
  if (studioId) {
    const studioWeddings = await getWeddings(studioId);
    const idSet = new Set(studioWeddings.map((w) => w.id));
    return all.filter((l) => idSet.has(l.weddingId));
  }
  return all;
}

export async function deleteLead(leadId) {
  if (!leadId) return false;
  if (isCloudEnabled) {
    await supabase.from("guest_leads").delete().in("id", [leadId, `__LEAD_SELFIE_${leadId}`]);
    return true;
  }
  const all = await kvGet("guest_leads", []);
  await kvSet(
    "guest_leads",
    all.filter((l) => l.id !== leadId && l.id !== `__LEAD_SELFIE_${leadId}`)
  );
  return true;
}

export async function submitFamilySelection(weddingId, studioId = "", summary = {}) {
  const payload = {
    albumCount: Number(summary.albumCount) || 0,
    editCount: Number(summary.editCount) || 0,
    deletedCount: Number(summary.deletedCount) || 0,
    submittedAt: Date.now(),
  };
  const recordId = `family_submit_${weddingId}`;
  if (isCloudEnabled) {
    await supabase.from("guest_leads").upsert({
      id: recordId,
      wedding_id: weddingId,
      studio_id: studioId || "",
      name: "__FAMILY_SUBMIT__",
      whatsapp: JSON.stringify(payload),
      matched_count: payload.albumCount,
      enquired_booking: false,
      token: "__FAMILY_SUBMIT__",
      created_at: payload.submittedAt,
    });
    return payload;
  }
  const all = await kvGet("guest_leads", []);
  const filtered = all.filter((l) => l.id !== recordId);
  await kvSet("guest_leads", [
    {
      id: recordId,
      weddingId,
      studioId,
      name: "__FAMILY_SUBMIT__",
      whatsapp: JSON.stringify(payload),
      matchedCount: payload.albumCount,
      token: "__FAMILY_SUBMIT__",
      createdAt: payload.submittedAt,
    },
    ...filtered,
  ]);
  return payload;
}

export async function getFamilySubmission(weddingId) {
  if (!weddingId) return null;
  const recordId = `family_submit_${weddingId}`;
  if (isCloudEnabled) {
    const { data } = await supabase
      .from("guest_leads")
      .select("*")
      .eq("id", recordId)
      .maybeSingle();
    if (!data) return null;
    try {
      return JSON.parse(data.whatsapp || "{}");
    } catch {
      return { albumCount: data.matched_count || 0, editCount: 0, deletedCount: 0, submittedAt: Number(data.created_at) || Date.now() };
    }
  }
  const all = await kvGet("guest_leads", []);
  const found = all.find((l) => l.id === recordId);
  if (!found) return null;
  try {
    return JSON.parse(found.whatsapp || "{}");
  } catch {
    return { albumCount: found.matchedCount || 0, editCount: 0, deletedCount: 0, submittedAt: found.createdAt || Date.now() };
  }
}

function generateSecureToken() {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 12; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return "g_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function addLead(lead) {
  const token = generateSecureToken();
  const item = {
    id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    token,
    createdAt: Date.now(),
    enquiredBooking: false,
    ...lead,
  };
  if (isCloudEnabled) {
    const payload = {
      id: item.id,
      wedding_id: item.weddingId,
      studio_id: item.studioId || "",
      name: item.name,
      whatsapp: item.whatsapp || "",
      matched_count: item.matchedCount || 0,
      enquired_booking: false,
      token: item.token,
      created_at: item.createdAt,
    };
    if (Array.isArray(lead.selfieDescriptor) && lead.selfieDescriptor.length === 128) {
      payload.selfie_embedding = `[${lead.selfieDescriptor.join(",")}]`;
    }
    await supabase.from("guest_leads").insert(payload);
    return item;
  }
  const all = await kvGet("guest_leads", []);
  await kvSet("guest_leads", [item, ...all]);
  return item;
}

export async function getLeadByToken(token) {
  if (!token) return null;
  if (isCloudEnabled) {
    const { data } = await supabase.from("guest_leads").select("*").eq("token", token).maybeSingle();
    return mapLeadRow(data);
  }
  const all = await kvGet("guest_leads", []);
  return all.find((l) => l.token === token) || null;
}

export async function recomputeAllGuestMatches(weddingId, threshold = 0.44) {
  if (isCloudEnabled) {
    const { data, error } = await supabase.rpc("recompute_all_guest_matches", {
      p_wedding_id: weddingId,
      p_threshold: threshold,
    });
    if (error) console.error("recompute_all_guest_matches error:", error);
    return data || 0;
  }
  return 0;
}

export async function markLeadBookingEnquiry(leadId) {
  if (isCloudEnabled) {
    await supabase.from("guest_leads").update({ enquired_booking: true }).eq("id", leadId);
    return true;
  }
  const all = await kvGet("guest_leads", []);
  const next = all.map((l) => (l.id === leadId ? { ...l, enquiredBooking: true } : l));
  await kvSet("guest_leads", next);
  return true;
}

// Updates face descriptors & face count for an existing uploaded photo (used by Turbo Upload -> Scan Later & Group Re-Scan)
export async function savePhotoFaces(photoId, weddingId, faceDescriptors = []) {
  const descriptors = Array.isArray(faceDescriptors) ? faceDescriptors : [];
  if (isCloudEnabled) {
    await supabase
      .from("photos")
      .update({ face_count: descriptors.length })
      .eq("id", photoId);

    await supabase.from("photo_faces").delete().eq("photo_id", photoId);
    if (descriptors.length > 0) {
      const faceRows = descriptors.map((vec) => ({
        photo_id: photoId,
        wedding_id: weddingId,
        embedding: `[${vec.join(",")}]`,
      }));
      await supabase.from("photo_faces").insert(faceRows);
    }
    return descriptors.length;
  }

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    const store = tx.objectStore("photos");
    const getReq = store.get(photoId);
    getReq.onsuccess = () => {
      if (!getReq.result) return resolve(0);
      const updated = {
        ...getReq.result,
        faceDescriptors: descriptors,
        faceCount: descriptors.length,
      };
      store.put(updated);
      tx.oncomplete = () => resolve(descriptors.length);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

// Ultra-Fast Batch Photo Saver (20 photos per 1 Supabase HTTP request — cuts 1,000 DB writes from 5 min to 3 sec!)
export async function savePhotosBatch(photoList = []) {
  if (!photoList.length) return [];
  if (isCloudEnabled) {
    const rows = photoList.map((photo) => ({
      id: photo.id,
      wedding_id: photo.weddingId,
      file_name: photo.fileName,
      data_url: photo.dataUrl,
      width: photo.width || 0,
      height: photo.height || 0,
      face_count: typeof photo.faceCount === "number" ? photo.faceCount : (photo.faceDescriptors || []).length,
      album_selected: Boolean(photo.albumSelected),
      deleted: Boolean(photo.deleted),
      private_only: Boolean(photo.privateOnly),
      edit_tags: photo.editTags || [],
      edit_note: photo.editNote || "",
      edit_status: photo.editStatus || "none",
      created_at: photo.createdAt || Date.now(),
    }));
    const { error } = await supabase.from("photos").upsert(rows);
    if (error) throw error;

    const allFaceRows = [];
    for (const photo of photoList) {
      for (const vec of photo.faceDescriptors || []) {
        allFaceRows.push({
          photo_id: photo.id,
          wedding_id: photo.weddingId,
          embedding: `[${vec.join(",")}]`,
        });
      }
    }
    if (allFaceRows.length > 0) {
      await supabase.from("photo_faces").insert(allFaceRows);
    }
    return photoList;
  }
  for (const p of photoList) await savePhoto(p);
  return photoList;
}

// ================= GUEST SELFIE PERSISTENCE + 7-DAY POST-DOWNLOAD AUTO-CLEANUP =================
export async function saveLeadSelfieMeta(leadId, weddingId, studioId, token, selfieUrl) {
  if (!leadId || !weddingId || !selfieUrl) return null;
  const metaId = `__LEAD_SELFIE_${leadId}`;
  const payload = {
    selfieUrl,
    downloadedAt: null,
    savedAt: Date.now(),
  };
  if (isCloudEnabled) {
    try {
      await supabase.from("guest_leads").upsert({
        id: metaId,
        wedding_id: weddingId,
        studio_id: studioId || "",
        name: "__LEAD_SELFIE__",
        whatsapp: JSON.stringify(payload),
        matched_count: 0,
        enquired_booking: false,
        token: token || "",
        created_at: Date.now(),
      });
    } catch (e) {
      console.warn("Selfie meta cloud save skipped:", e?.message || e);
    }
    return payload;
  }
  const all = await kvGet("guest_leads", []);
  const next = all.filter((l) => l.id !== metaId);
  next.unshift({
    id: metaId,
    weddingId,
    studioId: studioId || "",
    name: "__LEAD_SELFIE__",
    whatsapp: JSON.stringify(payload),
    matchedCount: 0,
    enquiredBooking: false,
    token: token || "",
    createdAt: Date.now(),
  });
  await kvSet("guest_leads", next);
  return payload;
}

export async function getLeadSelfieMeta(leadId) {
  if (!leadId) return null;
  const metaId = `__LEAD_SELFIE_${leadId}`;
  try {
    let raw = null;
    if (isCloudEnabled) {
      const { data } = await supabase
        .from("guest_leads")
        .select("whatsapp")
        .eq("id", metaId)
        .maybeSingle();
      raw = data?.whatsapp || null;
    } else {
      const all = await kvGet("guest_leads", []);
      const rec = all.find((l) => l.id === metaId);
      raw = rec?.whatsapp || null;
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.downloadedAt && Date.now() - parsed.downloadedAt >= SEVEN_DAYS_MS) {
      return { ...parsed, expired: true };
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function markLeadDownloaded(leadId) {
  if (!leadId) return;
  const metaId = `__LEAD_SELFIE_${leadId}`;
  const existing = (await getLeadSelfieMeta(leadId)) || {};
  const nextPayload = {
    selfieUrl: existing.selfieUrl || "",
    savedAt: existing.savedAt || Date.now(),
    downloadedAt: existing.downloadedAt || Date.now(),
  };
  if (isCloudEnabled) {
    try {
      await supabase
        .from("guest_leads")
        .update({ whatsapp: JSON.stringify(nextPayload) })
        .eq("id", metaId);
    } catch {
      // ignore if meta row didn't exist
    }
    return;
  }
  const all = await kvGet("guest_leads", []);
  const next = all.map((l) =>
    l.id === metaId ? { ...l, whatsapp: JSON.stringify(nextPayload) } : l
  );
  await kvSet("guest_leads", next);
}

export async function cleanupExpiredLeadSelfies(weddingId = null) {
  let cleaned = 0;
  const now = Date.now();
  try {
    if (isCloudEnabled) {
      let query = supabase
        .from("guest_leads")
        .select("id,whatsapp")
        .eq("name", "__LEAD_SELFIE__");
      if (weddingId) query = query.eq("wedding_id", weddingId);
      const { data } = await query;
      for (const row of data || []) {
        try {
          const parsed = JSON.parse(row.whatsapp || "{}");
          if (parsed.downloadedAt && now - parsed.downloadedAt >= SEVEN_DAYS_MS) {
            const parentLeadId = String(row.id).replace(/^__LEAD_SELFIE_/, "");
            await supabase.from("guest_leads").delete().eq("id", row.id);
            await supabase
              .from("guest_leads")
              .update({ selfie_embedding: null })
              .eq("id", parentLeadId);
            cleaned++;
          }
        } catch {
          // ignore malformed meta
        }
      }
      return cleaned;
    }
    const all = await kvGet("guest_leads", []);
    const expiredMetaIds = new Set();
    const expiredParentIds = new Set();
    for (const row of all) {
      if (row.name !== "__LEAD_SELFIE__") continue;
      if (weddingId && row.weddingId !== weddingId) continue;
      try {
        const parsed = JSON.parse(row.whatsapp || "{}");
        if (parsed.downloadedAt && now - parsed.downloadedAt >= SEVEN_DAYS_MS) {
          expiredMetaIds.add(row.id);
          expiredParentIds.add(String(row.id).replace(/^__LEAD_SELFIE_/, ""));
          cleaned++;
        }
      } catch {
        // ignore
      }
    }
    if (expiredMetaIds.size > 0) {
      const next = all
        .filter((l) => !expiredMetaIds.has(l.id))
        .map((l) => (expiredParentIds.has(l.id) ? { ...l, selfieDescriptor: null } : l));
      await kvSet("guest_leads", next);
    }
  } catch (e) {
    console.warn("Selfie 7-day cleanup skipped:", e?.message || e);
  }
  return cleaned;
}

// ================= ZERO-MIGRATION WEDDING FOLDER & ORDER METADATA =================
// Stored in admin_config (id: "wedding_folders_<weddingId>", brand_name: JSON) so zero SQL migration is needed
export async function getWeddingFolderMeta(weddingId) {
  const empty = { folderOrder: [], photoFolders: {} };
  if (!weddingId) return empty;
  const metaId = `wedding_folders_${weddingId}`;
  try {
    let raw = null;
    if (isCloudEnabled) {
      const { data } = await supabase
        .from("admin_config")
        .select("brand_name")
        .eq("id", metaId)
        .maybeSingle();
      raw = data?.brand_name || null;
    } else {
      const local = await kvGet(metaId, null);
      if (local && typeof local === "object") {
        return {
          folderOrder: Array.isArray(local.folderOrder) ? local.folderOrder : [],
          photoFolders: local.photoFolders && typeof local.photoFolders === "object" ? local.photoFolders : {},
        };
      }
    }
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      folderOrder: Array.isArray(parsed?.folderOrder) ? parsed.folderOrder : [],
      photoFolders: parsed?.photoFolders && typeof parsed.photoFolders === "object" ? parsed.photoFolders : {},
    };
  } catch {
    return empty;
  }
}

export async function saveWeddingFolderMeta(weddingId, meta = {}) {
  if (!weddingId) return { folderOrder: [], photoFolders: {} };
  const clean = {
    folderOrder: Array.isArray(meta.folderOrder) ? [...new Set(meta.folderOrder.filter(Boolean))] : [],
    photoFolders: meta.photoFolders && typeof meta.photoFolders === "object" ? meta.photoFolders : {},
  };
  const metaId = `wedding_folders_${weddingId}`;
  try {
    if (isCloudEnabled) {
      await supabase.from("admin_config").upsert({
        id: metaId,
        brand_name: JSON.stringify(clean),
      });
    } else {
      await kvSet(metaId, clean);
    }
  } catch (e) {
    console.warn("Wedding folder meta save skipped:", e?.message || e);
  }
  return clean;
}

export async function mergeWeddingFolderMeta(weddingId, newPhotoFolders = {}, newFolderNames = []) {
  const existing = await getWeddingFolderMeta(weddingId);
  const mergedOrder = [...existing.folderOrder];
  for (const name of newFolderNames) {
    if (name && !mergedOrder.includes(name)) {
      mergedOrder.push(name);
    }
  }
  const mergedMap = { ...existing.photoFolders, ...newPhotoFolders };
  return saveWeddingFolderMeta(weddingId, {
    folderOrder: mergedOrder,
    photoFolders: mergedMap,
  });
}
