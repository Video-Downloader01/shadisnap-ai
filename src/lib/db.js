// ShadiSnap AI Multi-Studio IndexedDB Store (Works 100% Locally + Ready for Supabase)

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
  supportWhatsapp: "919876543210",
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
    passcode: "1234",
    plan: "Pro Monthly",
    active: true,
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
    albumLimit: 250,
    createdAt: Date.now() - 86400000 * 2,
  },
];

export async function getAdminConfig() {
  return kvGet("admin_config", DEFAULT_ADMIN);
}

export async function saveAdminConfig(cfg) {
  return kvSet("admin_config", cfg);
}

export async function getStudios() {
  return kvGet("studios", DEFAULT_STUDIOS);
}

export async function saveStudios(list) {
  return kvSet("studios", list);
}

export async function getStudioById(studioId) {
  const list = await getStudios();
  if (!studioId) return list[0] || DEFAULT_STUDIOS[0];
  return list.find((s) => s.id === studioId) || null;
}

export async function getStudio() {
  const list = await getStudios();
  return list[0] || DEFAULT_STUDIOS[0];
}

export async function saveStudio(studio) {
  const list = await getStudios();
  const exists = list.some((s) => s.id === studio.id);
  const next = exists
    ? list.map((s) => (s.id === studio.id ? { ...s, ...studio } : s))
    : [studio, ...list];
  await saveStudios(next);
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
    initials,
    passcode: (data.passcode || String(Math.floor(1000 + Math.random() * 9000))).trim(),
    plan: data.plan || "Free Trial",
    active: true,
    createdAt: Date.now(),
  };
  await saveStudios([newStudio, ...list]);
  return newStudio;
}

export async function updateStudio(studioId, patch) {
  const list = await getStudios();
  const next = list.map((s) => (s.id === studioId ? { ...s, ...patch } : s));
  await saveStudios(next);
  return next.find((s) => s.id === studioId) || null;
}

export async function deleteStudio(studioId) {
  const list = await getStudios();
  await saveStudios(list.filter((s) => s.id !== studioId));
  const weddings = await getWeddings(studioId);
  for (const w of weddings) {
    await deleteWedding(w.id);
  }
}

export async function getWeddings(studioId = null) {
  const all = await kvGet("weddings", DEFAULT_WEDDINGS);
  if (!studioId) return all;
  return all.filter((w) => (w.studioId || DEFAULT_STUDIOS[0].id) === studioId);
}

export async function saveWeddings(weddings) {
  return kvSet("weddings", weddings);
}

export async function createWedding(data, studioId = DEFAULT_STUDIOS[0].id) {
  const weddings = await getWeddings();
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
    albumLimit: Number(data.albumLimit) || 250,
    createdAt: Date.now(),
  };
  await saveWeddings([newW, ...weddings]);
  return newW;
}

export async function updateWedding(id, patch) {
  const weddings = await getWeddings();
  const next = weddings.map((w) => (w.id === id ? { ...w, ...patch } : w));
  await saveWeddings(next);
  return next.find((w) => w.id === id);
}

export async function deleteWedding(id) {
  const weddings = await getWeddings();
  await saveWeddings(weddings.filter((w) => w.id !== id));
  const photos = await getPhotosByWedding(id);
  for (const p of photos) {
    await hardDeletePhoto(p.id);
  }
}

export async function getPhotosByWedding(weddingId) {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction("photos", "readonly");
    const idx = tx.objectStore("photos").index("weddingId");
    const req = idx.getAll(weddingId);
    req.onsuccess = () =>
      resolve((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
    req.onerror = () => resolve([]);
  });
}

export async function getAllPhotosCount(studioId = null) {
  if (studioId) {
    const weddings = await getWeddings(studioId);
    let total = 0;
    for (const w of weddings) {
      const list = await getPhotosByWedding(w.id);
      total += list.length;
    }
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
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    tx.objectStore("photos").put(photo);
    tx.oncomplete = () => resolve(photo);
    tx.onerror = () => reject(tx.error);
  });
}

export async function updatePhoto(photoId, patch) {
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
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    tx.objectStore("photos").delete(photoId);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getLeads(weddingId = null, studioId = null) {
  const all = await kvGet("guest_leads", []);
  if (weddingId) return all.filter((l) => l.weddingId === weddingId);
  if (studioId) {
    const studioWeddings = await getWeddings(studioId);
    const idSet = new Set(studioWeddings.map((w) => w.id));
    return all.filter((l) => idSet.has(l.weddingId));
  }
  return all;
}

export async function addLead(lead) {
  const all = await kvGet("guest_leads", []);
  const token = `${(lead.name || "guest").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8)}-${Math.random().toString(36).slice(2, 7)}`;
  const item = {
    id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    token,
    createdAt: Date.now(),
    enquiredBooking: false,
    ...lead,
  };
  await kvSet("guest_leads", [item, ...all]);
  return item;
}

export async function markLeadBookingEnquiry(leadId) {
  const all = await kvGet("guest_leads", []);
  const next = all.map((l) => (l.id === leadId ? { ...l, enquiredBooking: true } : l));
  await kvSet("guest_leads", next);
}

export async function getLeadByToken(token) {
  const all = await kvGet("guest_leads", []);
  return all.find((l) => l.token === token) || null;
}