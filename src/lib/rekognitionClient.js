// Frontend Client for ShadiSnap Dual-Engine AI:
// Primary: AWS Rekognition (/api/rekognition — 99.8% accuracy, 0.3s cloud scan, up to 100 faces/photo)
// Backup: InsightFace 512-d API (VITE_INSIGHTFACE_API_URL) or Browser AI Fallback

let cachedStatus = null;

export async function getCloudAIStatus(force = false) {
  if (cachedStatus && !force) return cachedStatus;
  try {
    const res = await fetch("/api/rekognition");
    if (!res.ok) throw new Error("status fail");
    const json = await res.json();
    cachedStatus = {
      awsEnabled: Boolean(json.enabled),
      region: json.region || "ap-south-1",
      insightBackupUrl: (import.meta.env.VITE_INSIGHTFACE_API_URL || "").trim(),
    };
  } catch {
    cachedStatus = {
      awsEnabled: false,
      region: "ap-south-1",
      insightBackupUrl: (import.meta.env.VITE_INSIGHTFACE_API_URL || "").trim(),
    };
  }
  return cachedStatus;
}

export async function indexPhotoInAwsRekognition(weddingId, photoId, imageUrl) {
  const res = await fetch("/api/rekognition", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "index",
      weddingId,
      photoId,
      imageUrl,
    }),
  });
  return res.json();
}

export async function searchSelfieInAwsRekognition(weddingId, selfieDataUrl, threshold = 90) {
  const res = await fetch("/api/rekognition", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "search",
      weddingId,
      imageBase64: selfieDataUrl,
      threshold,
    }),
  });
  return res.json();
}

export async function deleteWeddingAwsCollection(weddingId) {
  try {
    await fetch("/api/rekognition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete-collection", weddingId }),
    });
  } catch {
    // ignore if AWS not enabled
  }
}
