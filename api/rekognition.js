// Zero-Dependency Hardened AWS Rekognition Serverless API (Vercel Node.js Runtime)
// Native Node crypto AWS Signature V4 + SSRF Guard + Rate Limiter + Payload Caps
import crypto from "crypto";

const SERVICE = "rekognition";
const MAX_BASE64_LEN = 8 * 1024 * 1024; // ~6MB binary image max
const MAX_FETCH_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_HOSTS = new Set(["res.cloudinary.com"]);

// Lightweight per-IP sliding-window rate limiter (protects AWS quota from abuse)
const rateBuckets = new Map();
function checkRateLimit(ip, action) {
  const limit = action === "index" ? 300 : action === "search" ? 60 : 15;
  const windowMs = 60_000;
  const key = `${ip}:${action}`;
  const now = Date.now();
  const entry = rateBuckets.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  rateBuckets.set(key, entry);
  // Prevent unbounded memory growth on long-lived warm lambdas
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (now > v.resetAt) rateBuckets.delete(k);
    }
  }
  return entry.count <= limit;
}

function hmac(key, data, encoding) {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest(encoding);
}

function sha256Hex(data) {
  return crypto.createHash("sha256").update(data, "utf8").digest("hex");
}

function getSignatureKey(secretKey, dateStamp, region, service) {
  const kDate = hmac("AWS4" + secretKey, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  return hmac(kService, "aws4_request");
}

async function callAwsRekognition(targetAction, payloadObj) {
  const accessKey = (process.env.AWS_ACCESS_KEY_ID || "").trim();
  const secretKey = (process.env.AWS_SECRET_ACCESS_KEY || "").trim();
  const region = (process.env.AWS_REGION || "ap-south-1").trim();

  if (!accessKey || !secretKey) {
    throw new Error("AWS_NOT_CONFIGURED");
  }

  const host = `rekognition.${region}.amazonaws.com`;
  const endpoint = `https://${host}/`;
  const body = JSON.stringify(payloadObj);
  const target = `RekognitionService.${targetAction}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body);

  const canonicalHeaders =
    `content-type:application/x-amz-json-1.1\n` +
    `host:${host}\n` +
    `x-amz-date:${amzDate}\n` +
    `x-amz-target:${target}\n`;
  const signedHeaders = "content-type;host;x-amz-date;x-amz-target";
  const canonicalRequest = `POST\n/\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;

  const credentialScope = `${dateStamp}/${region}/${SERVICE}/aws4_request`;
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${sha256Hex(canonicalRequest)}`;
  const signingKey = getSignatureKey(secretKey, dateStamp, region, SERVICE);
  const signature = hmac(signingKey, stringToSign, "hex");

  const authHeader =
    `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-amz-json-1.1",
      "X-Amz-Date": amzDate,
      "X-Amz-Target": target,
      Authorization: authHeader,
    },
    body,
  });

  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    json = {};
  }

  if (!res.ok) {
    const errType = (json.__type || "").split("#").pop();
    const err = new Error(json.message || json.Message || `AWS ${errType || res.status}`);
    err.awsType = errType;
    err.statusCode = res.status;
    throw err;
  }
  return json;
}

function isValidWeddingId(id) {
  return typeof id === "string" && /^[a-zA-Z0-9_.-]{2,96}$/.test(id.trim());
}

function toCollectionId(weddingId) {
  return `shadisnap_${String(weddingId || "default").replace(/[^a-zA-Z0-9_.-]/g, "_")}`.slice(0, 128);
}

async function ensureCollection(collectionId) {
  try {
    await callAwsRekognition("CreateCollection", { CollectionId: collectionId });
  } catch (err) {
    if (err.awsType !== "ResourceAlreadyExistsException") {
      throw err;
    }
  }
}

// Strict SSRF-protected image fetcher (Cloudinary HTTPS only + size cap + timeout)
async function imageUrlToBase64(imageUrl) {
  let parsed;
  try {
    parsed = new URL(imageUrl);
  } catch {
    throw new Error("INVALID_IMAGE_URL");
  }
  if (parsed.protocol !== "https:" || !ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error("DISALLOWED_IMAGE_HOST");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(parsed.toString(), { signal: controller.signal, redirect: "error" });
    if (!res.ok) throw new Error(`Image fetch failed (${res.status})`);
    const contentLen = Number(res.headers.get("content-length") || 0);
    if (contentLen > MAX_FETCH_BYTES) throw new Error("IMAGE_TOO_LARGE");
    const arrBuf = await res.arrayBuffer();
    if (arrBuf.byteLength > MAX_FETCH_BYTES) throw new Error("IMAGE_TOO_LARGE");
    return Buffer.from(arrBuf).toString("base64");
  } finally {
    clearTimeout(timer);
  }
}

function stripDataUrlPrefix(b64OrDataUrl) {
  if (typeof b64OrDataUrl !== "string" || !b64OrDataUrl) return "";
  if (b64OrDataUrl.length > MAX_BASE64_LEN) {
    throw new Error("IMAGE_TOO_LARGE");
  }
  const idx = b64OrDataUrl.indexOf("base64,");
  return idx >= 0 ? b64OrDataUrl.slice(idx + 7) : b64OrDataUrl;
}

const ALLOWED_ACTIONS = new Set(["index", "search", "delete-collection"]);

function isAllowedOrigin(origin = "") {
  if (!origin) return true;
  try {
    const u = new URL(origin);
    const h = u.hostname.toLowerCase();
    return (
      h === "shadisnap-ai.vercel.app" ||
      h.endsWith(".vercel.app") ||
      h === "localhost" ||
      h === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  const origin = String(req.headers.origin || "");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Cache-Control", "no-store");
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return isAllowedOrigin(origin) ? res.status(200).end() : res.status(403).end();
  }

  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ ok: false, error: "Forbidden origin" });
  }

  const configured = Boolean(
    (process.env.AWS_ACCESS_KEY_ID || "").trim() &&
      (process.env.AWS_SECRET_ACCESS_KEY || "").trim()
  );

  // GET /api/rekognition -> fast engine status check (no vendor/region leakage)
  if (req.method === "GET") {
    return res.status(200).json({
      enabled: configured,
      provider: configured ? "shadisnap-cloud-ai" : "local-ai",
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  if (!configured) {
    return res.status(200).json({ ok: false, fallback: true, error: "CLOUD_AI_UNAVAILABLE" });
  }

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({ ok: false, error: "Invalid request payload" });
    }
  } catch {
    return res.status(400).json({ ok: false, error: "Invalid JSON payload" });
  }

  try {
    const { action, weddingId, photoId, imageUrl, imageBase64, threshold } = body;
    if (!ALLOWED_ACTIONS.has(action)) {
      return res.status(400).json({ ok: false, error: "Invalid action" });
    }

    const ip =
      String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown")
        .split(",")[0]
        .trim();

    if (!checkRateLimit(ip, action || "unknown")) {
      return res.status(429).json({ ok: false, error: "Too many requests. Please try again in a minute." });
    }

    if (!isValidWeddingId(weddingId)) {
      return res.status(400).json({ ok: false, error: "Invalid weddingId" });
    }

    const collectionId = toCollectionId(weddingId);

    // 1. INDEX FACES
    if (action === "index") {
      if (!photoId || typeof photoId !== "string" || !/^[a-zA-Z0-9_.-]{2,128}$/.test(photoId) || (!imageUrl && !imageBase64)) {
        return res.status(400).json({ ok: false, error: "Invalid photoId or missing image" });
      }
      await ensureCollection(collectionId);
      const bytes = imageBase64
        ? stripDataUrlPrefix(imageBase64)
        : await imageUrlToBase64(imageUrl);

      const safeExtId = String(photoId).replace(/[^a-zA-Z0-9_.\-:]/g, "_").slice(0, 128);
      const out = await callAwsRekognition("IndexFaces", {
        CollectionId: collectionId,
        ExternalImageId: safeExtId,
        Image: { Bytes: bytes },
        MaxFaces: 100,
        QualityFilter: "NONE",
        DetectionAttributes: [],
      });

      const faceCount = (out.FaceRecords || []).length;
      return res.status(200).json({ ok: true, faceCount });
    }

    // 2. SEARCH SELFIE (accepts base64 OR verified Cloudinary selfie URL for zero re-selfie!)
    if (action === "search") {
      if (!imageBase64 && !imageUrl) {
        return res.status(400).json({ ok: false, error: "Missing selfie image" });
      }
      let bytes = "";
      if (imageBase64 && /^https?:\/\//i.test(imageBase64.trim())) {
        bytes = await imageUrlToBase64(imageBase64.trim());
      } else if (imageBase64) {
        bytes = stripDataUrlPrefix(imageBase64);
      } else {
        bytes = await imageUrlToBase64(imageUrl);
      }

      const rawTh = typeof threshold === "number" ? threshold : 82;
      const minSimilarity = Math.max(55, Math.min(99, Math.round(rawTh)));

      try {
        const out = await callAwsRekognition("SearchFacesByImage", {
          CollectionId: collectionId,
          Image: { Bytes: bytes },
          FaceMatchThreshold: minSimilarity,
          MaxFaces: 4000,
        });

        const photoScoreMap = new Map();
        for (const m of out.FaceMatches || []) {
          const pid = m.Face?.ExternalImageId;
          const sim = Math.round(m.Similarity || 90);
          if (pid && (!photoScoreMap.has(pid) || sim > photoScoreMap.get(pid))) {
            photoScoreMap.set(pid, sim);
          }
        }

        const matches = Array.from(photoScoreMap.entries())
          .map(([id, matchScore]) => ({ photoId: id, matchScore }))
          .sort((a, b) => b.matchScore - a.matchScore);

        return res.status(200).json({ ok: true, matches });
      } catch (err) {
        if (err.awsType === "ResourceNotFoundException") {
          return res.status(200).json({ ok: true, matches: [] });
        }
        if (err.awsType === "InvalidParameterException") {
          return res.status(200).json({
            ok: false,
            error: "Face not clearly detected — please take a clear front-facing selfie.",
          });
        }
        throw err;
      }
    }

    // 3. DELETE COLLECTION
    if (action === "delete-collection") {
      try {
        await callAwsRekognition("DeleteCollection", { CollectionId: collectionId });
      } catch (err) {
        if (err.awsType !== "ResourceNotFoundException") throw err;
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ ok: false, error: "Unknown action" });
  } catch (err) {
    console.error("AWS Rekognition API error:", err?.message || err);
    if (err?.message === "DISALLOWED_IMAGE_HOST" || err?.message === "INVALID_IMAGE_URL") {
      return res.status(400).json({ ok: false, error: "Invalid image source." });
    }
    if (err?.message === "IMAGE_TOO_LARGE") {
      return res.status(413).json({ ok: false, error: "Image too large (max 6MB)." });
    }
    return res.status(500).json({ ok: false, error: "Face matching service temporarily unavailable." });
  }
}
