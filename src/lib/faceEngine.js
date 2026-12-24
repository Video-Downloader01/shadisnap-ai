const SCRIPT_CDN = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/dist/face-api.js";
const MODEL_CDN = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model";

let modelsLoaded = false;
let loadingPromise = null;

function loadFaceApiScript() {
  return new Promise((resolve, reject) => {
    if (window.faceapi) return resolve(window.faceapi);
    const existing = document.querySelector(`script[src="${SCRIPT_CDN}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.faceapi));
      existing.addEventListener("error", reject);
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT_CDN;
    script.async = true;
    script.onload = () => resolve(window.faceapi);
    script.onerror = () => reject(new Error("AI Face Engine script load failed"));
    document.head.appendChild(script);
  });
}

export async function loadFaceModels(onStatus) {
  if (modelsLoaded && window.faceapi) return true;
  if (loadingPromise) return loadingPromise;
  loadingPromise = (async () => {
    try {
      onStatus?.("Loading High-Accuracy AI Face Engine...");
      const faceapi = await loadFaceApiScript();
      await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_CDN);
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_CDN);
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_CDN);
      modelsLoaded = true;
      onStatus?.("AI Face Engine Ready");
      return true;
    } catch (err) {
      console.warn("Face model CDN load failed:", err);
      loadingPromise = null;
      return false;
    }
  })();
  return loadingPromise;
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function createNormalizedCanvas(img, flipHorizontal = false, enhanceLight = false) {
  const maxDim = 1280;
  const scale = Math.max(img.width, img.height) > maxDim ? maxDim / Math.max(img.width, img.height) : 1;
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (enhanceLight) ctx.filter = "brightness(1.12) contrast(1.08)";
  if (flipHorizontal) { ctx.translate(w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(img, 0, 0, w, h);
  return canvas;
}

function normalizeVector(vec) {
  let norm = 0;
  for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  return vec.map((v) => v / norm);
}

export async function extractFaceDescriptors(dataUrl) {
  const ready = await loadFaceModels();
  if (!ready || !window.faceapi) return [];
  const faceapi = window.faceapi;
  const img = await loadImageElement(dataUrl);
  let detections = await faceapi
    .detectAllFaces(createNormalizedCanvas(img, false, false), new faceapi.SsdMobilenetv1Options({ minConfidence: 0.42 }))
    .withFaceLandmarks()
    .withFaceDescriptors();

  if (detections.length === 0) {
    detections = await faceapi
      .detectAllFaces(createNormalizedCanvas(img, false, true), new faceapi.SsdMobilenetv1Options({ minConfidence: 0.38 }))
      .withFaceLandmarks()
      .withFaceDescriptors();
  }

  return detections
    .filter((d) => d.detection.box.width >= 26 && d.detection.box.height >= 26)
    .map((d) => normalizeVector(Array.from(d.descriptor)));
}

export async function extractSelfieDescriptor(dataUrl) {
  const ready = await loadFaceModels();
  if (!ready || !window.faceapi) return { ok: false, error: "AI engine load nahi ho paya — internet check karein." };
  const faceapi = window.faceapi;
  const img = await loadImageElement(dataUrl);
  const d1 = await faceapi
    .detectSingleFace(createNormalizedCanvas(img, false, true), new faceapi.SsdMobilenetv1Options({ minConfidence: 0.45 }))
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!d1) return { ok: false, error: "Chehra saaf nahi dikha! Kripya roshni me seedha dekh kar dubara selfie lein." };

  let finalVec = Array.from(d1.descriptor);
  try {
    const d2 = await faceapi
      .detectSingleFace(createNormalizedCanvas(img, true, true), new faceapi.SsdMobilenetv1Options({ minConfidence: 0.45 }))
      .withFaceLandmarks()
      .withFaceDescriptor();
    if (d2) {
      const v2 = Array.from(d2.descriptor);
      finalVec = finalVec.map((val, i) => (val + v2[i]) / 2);
    }
  } catch {}

  return { ok: true, descriptor: normalizeVector(finalVec) };
}

export function euclideanDistance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) { const diff = a[i] - b[i]; sum += diff * diff; }
  return Math.sqrt(sum);
}

export function matchPhotosBySelfie(selfieDescriptor, photos, threshold = 0.56) {
  const matched = [];
  for (const photo of photos) {
    if (photo.deleted || photo.privateOnly) continue;
    const faces = photo.faceDescriptors || [];
    let bestDist = 999;
    for (const vec of faces) {
      const dist = euclideanDistance(selfieDescriptor, vec);
      if (dist < bestDist) bestDist = dist;
    }
    if (bestDist <= threshold) {
      const confidence = Math.max(82, Math.min(99, Math.round((1 - bestDist / 1.15) * 100)));
      matched.push({ ...photo, matchScore: confidence, matchDist: bestDist });
    }
  }
  return matched.sort((a, b) => a.matchDist - b.matchDist);
}
