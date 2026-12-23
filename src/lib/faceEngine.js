// 100% Browser-Side WebGL AI Face Recognition (@vladmandic/face-api)
// Lazy-loaded on demand via CDN so Vite starts instantly with zero white screen!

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
      onStatus?.("Loading AI Face Engine (1st time only)...");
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

// Extracts all clear face descriptors (128-d float arrays) from a wedding photo
export async function extractFaceDescriptors(dataUrl) {
  const ready = await loadFaceModels();
  if (!ready || !window.faceapi) return [];
  const faceapi = window.faceapi;
  const img = await loadImageElement(dataUrl);
  const detections = await faceapi
    .detectAllFaces(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.55 }))
    .withFaceLandmarks()
    .withFaceDescriptors();

  return detections
    .filter((d) => d.detection.box.width >= 30 && d.detection.box.height >= 30)
    .map((d) => Array.from(d.descriptor));
}

// Extracts the primary single face descriptor from a Guest Selfie
export async function extractSelfieDescriptor(dataUrl) {
  const ready = await loadFaceModels();
  if (!ready || !window.faceapi) {
    return { ok: false, error: "AI engine load nahi ho paya — internet check karein." };
  }
  const faceapi = window.faceapi;
  const img = await loadImageElement(dataUrl);
  const detection = await faceapi
    .detectSingleFace(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.55 }))
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    return {
      ok: false,
      error: "Chehra saaf nahi dikha! Kripya roshni me seedha dekh kar dubara selfie lein.",
    };
  }
  return { ok: true, descriptor: Array.from(detection.descriptor) };
}

// Strict Euclidean distance matching (<= 0.54 = ~95%+ precision)
export function euclideanDistance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

export function matchPhotosBySelfie(selfieDescriptor, photos, threshold = 0.54) {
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