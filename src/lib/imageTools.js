import QRCode from "qrcode";
// Memory-Safe Browser HD Compression (Blob + DataURL), 1-Click AI Light/Exposure Auto-Fix,
// Classy Studio Signature Watermark, Lightroom Filter Copy, Windows .BAT Auto-Sort Generator,
// 4-Mode Branded QR (Studio Logo / Instagram Gradient Icon / Studio Initials / ShadiSnap SS)
// & 9-Theme × 5-Frame × 10-Font 1200x1800 Royal Standee PNG

export const COUPLE_FONTS = [
  { id: "royal-script", label: "Royal Cursive", cssClass: "font-royal-script", canvasFont: '"Great Vibes", cursive', scale: 1.0 },
  { id: "royal-brush", label: "Elegant Brush", cssClass: "font-royal-brush", canvasFont: '"Alex Brush", cursive', scale: 0.96 },
  { id: "royal-dancing", label: "Modern Romantic", cssClass: "font-royal-dancing", canvasFont: '"Dancing Script", cursive', scale: 0.9 },
  { id: "royal-crown", label: "Maharaja Crown", cssClass: "font-royal-crown", canvasFont: '"Cinzel Decorative", serif', scale: 0.62 },
  { id: "royal-serif", label: "Editorial Luxury", cssClass: "font-royal-serif", canvasFont: '"Playfair Display", serif', scale: 0.72 },
  { id: "royal-signature", label: "Signature Minimal", cssClass: "font-royal-signature", canvasFont: '"Sacramento", cursive', scale: 1.05 },
  { id: "royal-parisienne", label: "Parisian Silk", cssClass: "font-royal-parisienne", canvasFont: '"Parisienne", cursive', scale: 0.94 },
  { id: "royal-pinyon", label: "Palace Calligrapher", cssClass: "font-royal-pinyon", canvasFont: '"Pinyon Script", cursive', scale: 1.02 },
  { id: "royal-tangerine", label: "Tall Vintage", cssClass: "font-royal-tangerine", canvasFont: '"Tangerine", cursive', scale: 1.24 },
  { id: "royal-cormorant", label: "Vogue Italic", cssClass: "font-royal-cormorant", canvasFont: 'italic 700 "Cormorant Garamond", Georgia, serif', scale: 0.84 },
];

export function normalizeInstagramHandle(raw = "") {
  const cleaned = String(raw || "").trim();
  if (!cleaned) return "";
  const match = cleaned.match(/instagram\.com\/([^/?#]+)/i);
  const handle = (match ? match[1] : cleaned).replace(/^@+/, "").replace(/\/+$/, "").trim();
  return handle ? `@${handle}` : "";
}

// Windows Explorer Natural Numeric Collator (1, 2, 10 / DSC_0001 -> DSC_1000)
const naturalCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export function naturalCompare(a = "", b = "") {
  return naturalCollator.compare(String(a || ""), String(b || ""));
}

// Extract folder name from webkitRelativePath ("Wedding/Haldi/DSC_001.JPG" -> "Haldi", "Haldi/DSC_001.JPG" -> "Haldi")
export function extractFolderNameFromFile(file) {
  const rel = String(file?.webkitRelativePath || "").replace(/\\/g, "/").trim();
  if (!rel || !rel.includes("/")) return "";
  const parts = rel.split("/").filter(Boolean);
  if (parts.length < 2) return "";
  // Immediate parent folder of the file
  return parts[parts.length - 2].trim();
}

// Sort photos strictly by Cameraman's Folder Order (1st -> 2nd -> 3rd) and Windows Natural Sequence inside each folder
export function sortPhotosByFolderAndSequence(photos = [], folderMeta = {}) {
  if (!Array.isArray(photos) || photos.length <= 1) return [...(photos || [])];
  const folderOrder = Array.isArray(folderMeta?.folderOrder) ? folderMeta.folderOrder : [];
  const photoFolders = folderMeta?.photoFolders && typeof folderMeta.photoFolders === "object" ? folderMeta.photoFolders : {};
  const rankMap = new Map();
  folderOrder.forEach((name, idx) => {
    if (name) rankMap.set(name, idx);
  });
  const hasAnyFolders = Object.keys(photoFolders).length > 0;

  return [...photos].sort((a, b) => {
    if (hasAnyFolders) {
      const fa = photoFolders[a.id] || "";
      const fb = photoFolders[b.id] || "";
      if (fa !== fb) {
        const ra = fa ? (rankMap.has(fa) ? rankMap.get(fa) : 9999) : 99999;
        const rb = fb ? (rankMap.has(fb) ? rankMap.get(fb) : 9999) : 99999;
        if (ra !== rb) return ra - rb;
        const fc = naturalCompare(fa, fb);
        if (fc !== 0) return fc;
      }
    }
    const nameCmp = naturalCompare(a.fileName || "", b.fileName || "");
    if (nameCmp !== 0) return nameCmp;
    return (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0);
  });
}

// Fast 64KB Binary JPEG EXIF Orientation Reader (returns 1..8)
async function readExifOrientation(file) {
  try {
    if (!file || typeof file.slice !== "function") return 1;
    const buf = await file.slice(0, 65536).arrayBuffer();
    const view = new DataView(buf);
    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) return 1;
    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffe1) {
        if (offset + 8 > view.byteLength) return 1;
        if (view.getUint32(offset + 2, false) !== 0x45786966) return 1; // "Exif"
        const tiffStart = offset + 8;
        const little = view.getUint16(tiffStart, false) === 0x4949;
        const firstIfd = view.getUint32(tiffStart + 4, little);
        const dirStart = tiffStart + firstIfd;
        if (dirStart + 2 > view.byteLength) return 1;
        const tags = view.getUint16(dirStart, little);
        for (let i = 0; i < tags; i++) {
          const entry = dirStart + 2 + i * 12;
          if (entry + 10 > view.byteLength) break;
          if (view.getUint16(entry, little) === 0x0112) {
            const val = view.getUint16(entry + 8, little);
            return val >= 1 && val <= 8 ? val : 1;
          }
        }
        return 1;
      } else if ((marker & 0xff00) !== 0xff00) {
        break;
      } else {
        const size = view.getUint16(offset, false);
        if (size < 2) break;
        offset += size;
      }
    }
  } catch {
    // ignore non-EXIF files
  }
  return 1;
}

function drawWithOrientation(ctx, img, w, h, orientation) {
  switch (orientation) {
    case 2: ctx.transform(-1, 0, 0, 1, w, 0); break;
    case 3: ctx.transform(-1, 0, 0, -1, w, h); break;
    case 4: ctx.transform(1, 0, 0, -1, 0, h); break;
    case 5: ctx.transform(0, 1, 1, 0, 0, 0); break;
    case 6: ctx.transform(0, 1, -1, 0, h, 0); break;
    case 7: ctx.transform(0, -1, -1, 0, h, w); break;
    case 8: ctx.transform(0, -1, 1, 0, 0, w); break;
    default: break;
  }
  ctx.drawImage(img, 0, 0, w, h);
}

// Instant 1-Click 90° Clockwise Rotate (Cloudinary a_90/a_180/a_270 URL transform — 0ms, zero re-upload!)
export async function rotatePhotoUrl90(url) {
  if (!url) return url;
  if (/^https?:\/\/res\.cloudinary\.com\//i.test(url) && url.includes("/image/upload/")) {
    const match = url.match(/\/image\/upload\/a_(90|180|270)\//);
    const current = match ? Number(match[1]) : 0;
    const next = (current + 90) % 360;
    const clean = url.replace(/\/image\/upload\/a_(90|180|270)\//, "/image/upload/");
    if (next === 0) return clean;
    return clean.replace("/image/upload/", `/image/upload/a_${next}/`);
  }
  // Fallback for local DataURLs
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext("2d");
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      const out = canvas.toDataURL("image/jpeg", 0.9);
      canvas.width = 0;
      canvas.height = 0;
      resolve(out);
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
}

// Memory-Safe Binary Blob Compressor with Automatic DSLR EXIF Upright Baking
// Prevents sideways portrait photos AND Android/iPhone Chrome OOM freezes on 1,000+ photos!
export async function compressToHDBlob(file, maxWidth = 1600, quality = 0.84) {
  // Fast modern path: createImageBitmap respects EXIF orientation natively & bakes pixels upright
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      const natW = bitmap.width;
      const natH = bitmap.height;
      const scale = Math.max(natW, natH) > maxWidth ? maxWidth / Math.max(natW, natH) : 1;
      const w = Math.max(1, Math.round(natW * scale));
      const h = Math.max(1, Math.round(natH * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0, w, h);
      bitmap.close();
      const blob = await new Promise((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error("Canvas toBlob failed"))), "image/jpeg", quality)
      );
      canvas.width = 0;
      canvas.height = 0;
      return { blob, width: w, height: h };
    } catch {
      // Fallback below
    }
  }

  const orientation = await readExifOrientation(file);
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const natW = img.naturalWidth || img.width;
      const natH = img.naturalHeight || img.height;
      const scale = Math.max(natW, natH) > maxWidth ? maxWidth / Math.max(natW, natH) : 1;
      const w = Math.max(1, Math.round(natW * scale));
      const h = Math.max(1, Math.round(natH * scale));
      const swap = orientation >= 5 && orientation <= 8;
      const canvas = document.createElement("canvas");
      canvas.width = swap ? h : w;
      canvas.height = swap ? w : h;
      const ctx = canvas.getContext("2d");
      drawWithOrientation(ctx, img, w, h, orientation);
      URL.revokeObjectURL(objectUrl);

      canvas.toBlob(
        (blob) => {
          const outW = canvas.width;
          const outH = canvas.height;
          canvas.width = 0;
          canvas.height = 0;
          if (!blob) {
            reject(new Error("Canvas toBlob failed"));
            return;
          }
          resolve({ blob, width: outW, height: outH });
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

// Memory-Safe DataURL Compressor with Automatic EXIF Upright Baking
export async function compressToHD(file, maxWidth = 1600, quality = 0.86) {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      const natW = bitmap.width;
      const natH = bitmap.height;
      const scale = Math.max(natW, natH) > maxWidth ? maxWidth / Math.max(natW, natH) : 1;
      const w = Math.max(1, Math.round(natW * scale));
      const h = Math.max(1, Math.round(natH * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0, w, h);
      bitmap.close();
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      canvas.width = 0;
      canvas.height = 0;
      return { dataUrl, width: w, height: h };
    } catch {
      // Fallback below
    }
  }

  const orientation = await readExifOrientation(file);
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const natW = img.naturalWidth || img.width;
      const natH = img.naturalHeight || img.height;
      const scale = Math.max(natW, natH) > maxWidth ? maxWidth / Math.max(natW, natH) : 1;
      const w = Math.max(1, Math.round(natW * scale));
      const h = Math.max(1, Math.round(natH * scale));
      const swap = orientation >= 5 && orientation <= 8;
      const canvas = document.createElement("canvas");
      canvas.width = swap ? h : w;
      canvas.height = swap ? w : h;
      const ctx = canvas.getContext("2d");
      drawWithOrientation(ctx, img, w, h, orientation);
      URL.revokeObjectURL(objectUrl);
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      const outW = canvas.width;
      const outH = canvas.height;
      canvas.width = 0;
      canvas.height = 0;
      resolve({ dataUrl, width: outW, height: outH });
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

// 1-Click Auto Light & Exposure Balance (Fixes Dark/Underexposed & Overexposed Photos in Browser)
export function autoEnhancePhoto(dataUrl, mode = "auto") {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (mode === "brighten") {
        ctx.filter = "brightness(1.22) contrast(1.08) saturate(1.10)";
      } else if (mode === "reduce-light") {
        ctx.filter = "brightness(0.86) contrast(1.12) saturate(1.08)";
      } else {
        ctx.filter = "brightness(1.12) contrast(1.10) saturate(1.12)";
      }
      ctx.drawImage(img, 0, 0);
      const out = canvas.toDataURL("image/jpeg", 0.9);
      canvas.width = 0;
      canvas.height = 0;
      resolve(out);
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

function loadImageSafe(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Crisp Vector Instagram Gradient Camera Badge (Zero pixelation at any size)
function drawInstagramBadge(ctx, cx, cy, radius) {
  ctx.save();
  const grad = ctx.createLinearGradient(cx - radius, cy + radius, cx + radius, cy - radius);
  grad.addColorStop(0, "#FEDA75");
  grad.addColorStop(0.25, "#FA7E1E");
  grad.addColorStop(0.55, "#D62976");
  grad.addColorStop(0.8, "#962FBF");
  grad.addColorStop(1, "#4F5BD5");

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  const boxSize = radius * 1.12;
  const boxX = cx - boxSize / 2;
  const boxY = cy - boxSize / 2;
  const cornerR = boxSize * 0.28;
  const strokeW = Math.max(2.2, radius * 0.11);

  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = strokeW;
  drawRoundedRect(ctx, boxX, boxY, boxSize, boxSize, cornerR);
  ctx.stroke();

  // Inner camera lens circle
  ctx.beginPath();
  ctx.arc(cx, cy, boxSize * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  // Top-right flash dot
  ctx.beginPath();
  ctx.arc(boxX + boxSize * 0.76, boxY + boxSize * 0.24, Math.max(1.8, radius * 0.075), 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();
}

// Classy Studio-Grade Corner Signature Watermark (NEVER covers faces!)
export async function applyStudioWatermark(dataUrl, studioName, studioLogoUrl = "") {
  const [img, logo] = await Promise.all([loadImageSafe(dataUrl), loadImageSafe(studioLogoUrl)]);
  if (!img) return dataUrl;

  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  const label = (studioName || "ShadiSnap Studio").trim();
  const fontSize = Math.max(20, Math.round(canvas.width * 0.024));
  const padX = Math.round(fontSize * 0.85);
  const padY = Math.round(fontSize * 0.45);
  const logoSize = logo ? Math.round(fontSize * 1.35) : 0;
  const gap = logo ? Math.round(fontSize * 0.45) : 0;

  ctx.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`;
  const textW = ctx.measureText(label).width;
  const boxW = padX * 2 + logoSize + gap + textW;
  const boxH = Math.max(logoSize, fontSize) + padY * 2;
  const margin = Math.max(20, Math.round(canvas.width * 0.025));
  const bx = canvas.width - boxW - margin;
  const by = canvas.height - boxH - margin;

  ctx.save();
  drawRoundedRect(ctx, bx, by, boxW, boxH, boxH / 2);
  ctx.fillStyle = "rgba(7, 11, 20, 0.62)";
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, canvas.width * 0.0018);
  ctx.strokeStyle = "rgba(255, 213, 79, 0.72)";
  ctx.stroke();

  if (logo) {
    const lx = bx + padX + logoSize / 2;
    const ly = by + boxH / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, logoSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logo, lx - logoSize / 2, ly - logoSize / 2, logoSize, logoSize);
    ctx.restore();
  }

  ctx.fillStyle = "rgba(255, 248, 225, 0.94)";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, bx + padX + logoSize + gap, by + boxH / 2 + 1);
  ctx.restore();

  const out = canvas.toDataURL("image/jpeg", 0.9);
  canvas.width = 0;
  canvas.height = 0;
  return out;
}

export function buildLightroomFilterString(photos) {
  return photos.map((p) => p.fileName.replace(/\.[^.]+$/, "")).join(", ");
}

function sanitizeBatText(str) {
  return String(str || "").replace(/["&|<>^%!`]/g, " ").replace(/\s+/g, " ").trim();
}

export function downloadWindowsSortBat(weddingTitle, selectedPhotos = [], editPhotos = [], photoFolders = {}) {
  const safeTitle = sanitizeBatText(weddingTitle || "Wedding");
  const safeName = safeTitle.replace(/[^a-zA-Z0-9]/g, "_").slice(0, 48) || "Wedding";
  const lines = [
    "@echo off",
    "setlocal EnableDelayedExpansion",
    "chcp 65001 >nul",
    'cd /d "%~dp0"',
    "set ALBUM_DIR=%~dp001_ALBUM_PRINT_READY",
    "set EDIT_DIR=%~dp002_NEEDS_EDITING",
    'if not exist "%ALBUM_DIR%" mkdir "%ALBUM_DIR%"',
    'if not exist "%EDIT_DIR%" mkdir "%EDIT_DIR%"',
    "set /a ALBUM_COPIED=0",
    "set /a EDIT_COPIED=0",
    "echo =======================================================",
    "echo   ShadiSnap AI - Original RAW + HD Photo Auto Sorter",
    `echo   Wedding: ${safeTitle}`,
    "echo   Note: Keep this .bat inside your original photos folder",
    "echo         (Automatically searches subfolders too!)",
    "echo =======================================================",
    "echo.",
    `echo [1/2] Finding ^& copying ${selectedPhotos.length} Album Selected original files...`,
  ];

  const seenAlbum = new Set();
  for (const p of selectedPhotos) {
    const base = sanitizeBatText((p.fileName || "").replace(/\.[^.]+$/, ""));
    if (!base || seenAlbum.has(base.toLowerCase())) continue;
    seenAlbum.add(base.toLowerCase());
    lines.push(`call :CopyMatches "${base}" "%ALBUM_DIR%" ALBUM_COPIED`);
  }

  lines.push("echo.");
  lines.push(`echo [2/2] Finding ^& copying ${editPhotos.length} Edit Requested original files...`);
  lines.push(
    `(echo ShadiSnap AI - Family Edit Instructions for ${safeTitle} & echo ======================================================= & echo.) > "%EDIT_DIR%\\Client_Edit_Notes.txt"`
  );

  const seenEdit = new Set();
  for (const p of editPhotos) {
    const safeFile = sanitizeBatText(p.fileName || "photo");
    const safeFolder = sanitizeBatText(photoFolders?.[p.id] || "");
    const folderPrefix = safeFolder ? `[${safeFolder}] ` : "";
    const base = sanitizeBatText((p.fileName || "").replace(/\.[^.]+$/, ""));
    const tags = sanitizeBatText((p.editTags || []).join(", "));
    const note = sanitizeBatText(p.editNote || "");
    if (base && !seenEdit.has(base.toLowerCase())) {
      seenEdit.add(base.toLowerCase());
      lines.push(`call :CopyMatches "${base}" "%EDIT_DIR%" EDIT_COPIED`);
    }
    lines.push(
      `echo ${folderPrefix}${safeFile}  --^>  [${tags || "Custom Edit"}] ${note} >> "%EDIT_DIR%\\Client_Edit_Notes.txt"`
    );
  }

  lines.push("echo.");
  lines.push("echo =======================================================");
  lines.push("echo   DONE! Original PC files copied successfully:");
  lines.push("echo   - 01_ALBUM_PRINT_READY : %ALBUM_COPIED% file(s) copied");
  lines.push("echo   - 02_NEEDS_EDITING     : %EDIT_COPIED% file(s) copied");
  lines.push("echo   - Notes saved in       : 02_NEEDS_EDITING\\Client_Edit_Notes.txt");
  lines.push("echo =======================================================");
  lines.push("echo.");
  lines.push("echo Tip: Agar 0 files copy hui to is .bat file ko apne ORIGINAL photos folder");
  lines.push("echo      ke andar rakh kar double-click karein.");
  lines.push("pause");
  lines.push("goto :eof");
  lines.push("");
  lines.push(":CopyMatches");
  lines.push('set "BASE=%~1"');
  lines.push('set "DEST=%~2"');
  lines.push('set "COUNTER=%~3"');
  lines.push('for /r "%~dp0" %%F in ("%BASE%.*") do (');
  lines.push('  echo "%%~dpF" | findstr /I /C:"01_ALBUM_PRINT_READY" /C:"02_NEEDS_EDITING" >nul');
  lines.push("  if errorlevel 1 (");
  lines.push('    copy /Y "%%~fF" "%DEST%\" >nul 2>&1');
  lines.push("    if not errorlevel 1 set /a %COUNTER%+=1");
  lines.push("  )");
  lines.push(")");
  lines.push("goto :eof");

  const blob = new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Sort_${safeName}_ShadiSnap.bat`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function generateBrandedQR(
  url,
  size = 600,
  { mode = "studio-logo", logoUrl = "", studioInitials = "ST", qrDarkColor = "#070B14" } = {}
) {
  const baseQr = await QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: qrDarkColor || "#070B14", light: "#FFFFFF" },
  });

  const shouldUsePhotoLogo = mode === "studio-logo" && Boolean(logoUrl);
  const [qrImg, studioLogo] = await Promise.all([
    loadImageSafe(baseQr),
    shouldUsePhotoLogo ? loadImageSafe(logoUrl) : Promise.resolve(null),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (qrImg) ctx.drawImage(qrImg, 0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const outerR = Math.round(size * 0.146);
  const innerR = Math.round(size * 0.122);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  if (mode === "instagram") {
    drawInstagramBadge(ctx, cx, cy, innerR);
    ctx.restore();
  } else if (studioLogo) {
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);
    const ratio = Math.max((innerR * 2) / studioLogo.width, (innerR * 2) / studioLogo.height);
    const dw = studioLogo.width * ratio;
    const dh = studioLogo.height * ratio;
    ctx.drawImage(studioLogo, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(4, Math.round(size * 0.008));
    ctx.strokeStyle = "#F59E0B";
    ctx.stroke();
  } else {
    const badgeText =
      mode === "shadisnap" ? "SS" : (studioInitials || "SS").toUpperCase().slice(0, 3);
    const bgGrad = ctx.createLinearGradient(cx - innerR, cy - innerR, cx + innerR, cy + innerR);
    bgGrad.addColorStop(0, "#1E293B");
    bgGrad.addColorStop(1, "#070B14");
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    const strokeGrad = ctx.createLinearGradient(cx - innerR, cy - innerR, cx + innerR, cy + innerR);
    strokeGrad.addColorStop(0, "#38BDF8");
    strokeGrad.addColorStop(0.5, "#FBBF24");
    strokeGrad.addColorStop(1, "#F472B6");
    ctx.lineWidth = Math.max(4, Math.round(size * 0.009));
    ctx.strokeStyle = strokeGrad;
    ctx.stroke();

    ctx.fillStyle = strokeGrad;
    const fontScale = badgeText.length >= 3 ? 0.74 : 0.92;
    ctx.font = `900 ${Math.round(innerR * fontScale)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, cx, cy + 2);
    ctx.restore();
  }

  const out = canvas.toDataURL("image/png");
  canvas.width = 0;
  canvas.height = 0;
  return out;
}

export async function downloadLuxuryStandeePNG({
  qrUrl,
  studio,
  wedding,
  theme = "maharaja-maroon",
  frameStyle = "royal-double",
  subtitle = "",
  fontId = "royal-script",
  showInstagramBadge = true,
}) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  const fontSpec = COUPLE_FONTS.find((f) => f.id === fontId) || COUPLE_FONTS[0];
  const W = 1200;
  const H = 1800;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const PALETTES = {
    "maharaja-maroon": {
      bgTop: "#2A0815",
      bgMid: "#5B0E24",
      bgBot: "#1B0510",
      accent: "#FFD54F",
      studioText: "#FFFFFF",
      cityBg: "#FFD54F",
      cityText: "#2A0815",
      ribbonBg: "#FFF8EB",
      ribbonBorder: "#F59E0B",
      coupleText: "#881337",
      subBg: "#7F1D1D",
      subText: "#FFF8EB",
      qrBorder: "#F43F5E",
      footerText: "rgba(255, 248, 235, 0.72)",
    },
    "royal-gold": {
      bgTop: "#050A16",
      bgMid: "#0E1A35",
      bgBot: "#070B14",
      accent: "#FBBF24",
      studioText: "#FFFFFF",
      cityBg: "#38BDF8",
      cityText: "#050A16",
      ribbonBg: "#0F172A",
      ribbonBorder: "#FBBF24",
      coupleText: "#FBBF24",
      subBg: "#1E293B",
      subText: "#E2E8F0",
      qrBorder: "#FBBF24",
      footerText: "rgba(148, 163, 184, 0.85)",
    },
    "ivory-floral": {
      bgTop: "#FFFDF7",
      bgMid: "#FBF3E4",
      bgBot: "#F5E6CC",
      accent: "#B45309",
      studioText: "#450A0A",
      cityBg: "#9F1239",
      cityText: "#FFFDF7",
      ribbonBg: "#FFFFFF",
      ribbonBorder: "#D97706",
      coupleText: "#881337",
      subBg: "#450A0A",
      subText: "#FDE68A",
      qrBorder: "#D97706",
      footerText: "rgba(69, 10, 10, 0.65)",
    },
    "emerald-rajwada": {
      bgTop: "#031A15",
      bgMid: "#064E3B",
      bgBot: "#021410",
      accent: "#FCD34D",
      studioText: "#ECFDF5",
      cityBg: "#FCD34D",
      cityText: "#031A15",
      ribbonBg: "#FFFBEB",
      ribbonBorder: "#D97706",
      coupleText: "#065F46",
      subBg: "#065F46",
      subText: "#FEF3C7",
      qrBorder: "#F59E0B",
      footerText: "rgba(209, 250, 229, 0.72)",
    },
    "rose-velvet": {
      bgTop: "#290B1A",
      bgMid: "#6D1B44",
      bgBot: "#1C0712",
      accent: "#FBCFE8",
      studioText: "#FFF1F2",
      cityBg: "#F472B6",
      cityText: "#290B1A",
      ribbonBg: "#FFF1F2",
      ribbonBorder: "#F472B6",
      coupleText: "#831843",
      subBg: "#831843",
      subText: "#FCE7F3",
      qrBorder: "#F472B6",
      footerText: "rgba(252, 231, 243, 0.74)",
    },
    "peacock-teal": {
      bgTop: "#041B26",
      bgMid: "#0B4F6C",
      bgBot: "#03121A",
      accent: "#FDE68A",
      studioText: "#F0FDFA",
      cityBg: "#2DD4BF",
      cityText: "#042F2E",
      ribbonBg: "#F0FDFA",
      ribbonBorder: "#14B8A6",
      coupleText: "#0F4C5C",
      subBg: "#134E4A",
      subText: "#CCFBF1",
      qrBorder: "#2DD4BF",
      footerText: "rgba(204, 251, 241, 0.72)",
    },
    "obsidian-noir": {
      bgTop: "#09090B",
      bgMid: "#18181B",
      bgBot: "#050507",
      accent: "#E4E4E7",
      studioText: "#FAFAFA",
      cityBg: "#F4F4F5",
      cityText: "#09090B",
      ribbonBg: "#18181B",
      ribbonBorder: "#A1A1AA",
      coupleText: "#FAFAFA",
      subBg: "#27272A",
      subText: "#E4E4E7",
      qrBorder: "#D4D4D8",
      footerText: "rgba(161, 161, 170, 0.8)",
    },
    "saffron-haldi": {
      bgTop: "#451A03",
      bgMid: "#B45309",
      bgBot: "#451A03",
      accent: "#FEF08A",
      studioText: "#FFFBEB",
      cityBg: "#7C2D12",
      cityText: "#FEF3C7",
      ribbonBg: "#FFFBEB",
      ribbonBorder: "#F59E0B",
      coupleText: "#7C2D12",
      subBg: "#78350F",
      subText: "#FEF08A",
      qrBorder: "#FACC15",
      footerText: "rgba(254, 243, 199, 0.76)",
    },
    "lavender-dream": {
      bgTop: "#1E1038",
      bgMid: "#4C1D95",
      bgBot: "#150A2B",
      accent: "#DDD6FE",
      studioText: "#F5F3FF",
      cityBg: "#C4B5FD",
      cityText: "#1E1038",
      ribbonBg: "#F5F3FF",
      ribbonBorder: "#A78BFA",
      coupleText: "#4C1D95",
      subBg: "#3B0764",
      subText: "#EDE9FE",
      qrBorder: "#C084FC",
      footerText: "rgba(237, 233, 254, 0.72)",
    },
  };

  const p = PALETTES[theme] || PALETTES["maharaja-maroon"];

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, p.bgTop);
  bg.addColorStop(0.5, p.bgMid);
  bg.addColorStop(1, p.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(W * 0.2, H * 0.16, 20, W * 0.2, H * 0.16, 420);
  glow1.addColorStop(0, "rgba(255, 213, 79, 0.22)");
  glow1.addColorStop(1, "rgba(255, 213, 79, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.82, H * 0.78, 20, W * 0.82, H * 0.78, 460);
  glow2.addColorStop(0, "rgba(56, 189, 248, 0.14)");
  glow2.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Frame Styles
  if (frameStyle === "minimal-editorial") {
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 18);
    ctx.stroke();
  } else if (frameStyle === "arch-crest") {
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(46, H - 46);
    ctx.lineTo(46, 360);
    ctx.arc(W / 2, 360, W / 2 - 46, Math.PI, 0, false);
    ctx.lineTo(W - 46, H - 46);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 213, 79, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(68, H - 68);
    ctx.lineTo(68, 365);
    ctx.arc(W / 2, 365, W / 2 - 68, Math.PI, 0, false);
    ctx.lineTo(W - 68, H - 68);
    ctx.closePath();
    ctx.stroke();
  } else if (frameStyle === "diamond-corners") {
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 28);
    ctx.stroke();
    // Draw 4 ornamental diamonds in corners
    const corners = [
      [44, 44],
      [W - 44, 44],
      [44, H - 44],
      [W - 44, H - 44],
    ];
    ctx.fillStyle = p.accent;
    for (const [cx0, cy0] of corners) {
      ctx.save();
      ctx.translate(cx0, cy0);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-16, -16, 32, 32);
      ctx.restore();
    }
  } else if (frameStyle === "velvet-glow") {
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 10;
    drawRoundedRect(ctx, 32, 32, W - 64, H - 64, 64);
    ctx.stroke();
    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 58, 58, W - 116, H - 116, 50);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // royal-double (default)
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 8;
    drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 42);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 213, 79, 0.45)";
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 32);
    ctx.stroke();
  }

  const [qrImg, studioLogo] = await Promise.all([
    loadImageSafe(qrUrl),
    loadImageSafe(studio?.logoUrl),
  ]);

  let topY = 128;
  if (studioLogo) {
    const r = 60;
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, topY + r, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(W / 2 - r, topY, r * 2, r * 2);
    const ratio = Math.max((r * 2) / studioLogo.width, (r * 2) / studioLogo.height);
    ctx.drawImage(
      studioLogo,
      W / 2 - (studioLogo.width * ratio) / 2,
      topY + r - (studioLogo.height * ratio) / 2,
      studioLogo.width * ratio,
      studioLogo.height * ratio
    );
    ctx.restore();
    ctx.beginPath();
    ctx.arc(W / 2, topY + r, r, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = p.accent;
    ctx.stroke();
    topY += 146;
  } else {
    topY += 20;
  }

  ctx.fillStyle = p.studioText;
  ctx.font = `800 68px "Playfair Display", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(studio?.name || "ShadiSnap Studio", W / 2, topY + 24);

  const cityLabel = (studio?.city || wedding?.city || "India").toUpperCase();
  ctx.font = `800 28px Inter, sans-serif`;
  const cityW = Math.max(250, ctx.measureText(cityLabel).width + 84);
  drawRoundedRect(ctx, W / 2 - cityW / 2, topY + 72, cityW, 52, 26);
  ctx.fillStyle = p.cityBg;
  ctx.fill();
  ctx.fillStyle = p.cityText;
  ctx.fillText(cityLabel, W / 2, topY + 99);

  const phoneClean = (studio?.whatsapp || "").replace(/\D/g, "");
  const instaHandle = normalizeInstagramHandle(studio?.instagram);
  const phoneDisplay = phoneClean ? `Cont. No. +${phoneClean}` : instaHandle || "AI Wedding Gallery";
  ctx.fillStyle = p.accent;
  ctx.font = `700 32px Inter, sans-serif`;
  ctx.fillText(phoneDisplay, W / 2, topY + 158);

  const qrCardSize = 600;
  const qrCardX = (W - qrCardSize) / 2;
  const qrCardY = topY + 198;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, qrCardX, qrCardY, qrCardSize, qrCardSize, 44);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 10;
  ctx.strokeStyle = p.qrBorder;
  drawRoundedRect(ctx, qrCardX, qrCardY, qrCardSize, qrCardSize, 44);
  ctx.stroke();

  if (qrImg) {
    const pad = 32;
    ctx.drawImage(qrImg, qrCardX + pad, qrCardY + pad, qrCardSize - pad * 2, qrCardSize - pad * 2);
  }

  let nextY = qrCardY + qrCardSize + 36;

  // Classy Instagram Handle Pill if studio added Instagram
  if (showInstagramBadge && instaHandle) {
    ctx.font = `700 30px Inter, sans-serif`;
    const handleText = `Follow ${instaHandle}`;
    const textW = ctx.measureText(handleText).width;
    const pillH = 60;
    const iconR = 20;
    const pillW = textW + iconR * 2 + 76;
    const pillX = (W - pillW) / 2;

    drawRoundedRect(ctx, pillX, nextY, pillW, pillH, pillH / 2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(244, 114, 182, 0.75)";
    ctx.stroke();

    drawInstagramBadge(ctx, pillX + 34, nextY + pillH / 2, iconR);

    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(handleText, pillX + 68, nextY + pillH / 2 + 1);
    ctx.textAlign = "center";
    nextY += pillH + 26;
  } else {
    nextY += 16;
  }

  const ribbonW = 1020;
  const ribbonH = 142;
  const ribbonX = (W - ribbonW) / 2;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 24;
  drawRoundedRect(ctx, ribbonX, nextY, ribbonW, ribbonH, 71);
  ctx.fillStyle = p.ribbonBg;
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 6;
  ctx.strokeStyle = p.ribbonBorder;
  drawRoundedRect(ctx, ribbonX, nextY, ribbonW, ribbonH, 71);
  ctx.stroke();

  const coupleText = `♥  ${wedding?.title || "Rahul weds Anjali"}  ♥`;
  ctx.fillStyle = p.coupleText;
  let scriptSize = Math.round(84 * fontSpec.scale);
  ctx.font = `700 ${scriptSize}px ${fontSpec.canvasFont}`;
  while (ctx.measureText(coupleText).width > ribbonW - 96 && scriptSize > 36) {
    scriptSize -= 4;
    ctx.font = `700 ${scriptSize}px ${fontSpec.canvasFont}`;
  }
  ctx.fillText(coupleText, W / 2, nextY + ribbonH / 2 + 6);

  const subY = nextY + ribbonH + 24;
  const subW = 820;
  const subH = 76;
  const subX = (W - subW) / 2;
  drawRoundedRect(ctx, subX, subY, subW, subH, 38);
  ctx.fillStyle = p.subBg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.accent;
  ctx.stroke();

  const subText =
    subtitle?.trim() ||
    `Wedding Memories • ${wedding?.date || ""} • ${wedding?.city || ""}`.replace(/•\s*$/, "");
  ctx.fillStyle = p.subText;
  ctx.font = `700 30px "Playfair Display", Georgia, serif`;
  ctx.fillText(subText, W / 2, subY + subH / 2 + 2);

  ctx.fillStyle = p.accent;
  ctx.font = `800 30px Inter, sans-serif`;
  ctx.fillText("SCAN QR  •  TAKE 1 SELFIE  •  GET YOUR HD PHOTOS", W / 2, H - 134);

  ctx.fillStyle = p.footerText;
  ctx.font = `600 24px Inter, sans-serif`;
  ctx.fillText("Powered by ShadiSnap AI", W / 2, H - 86);

  const pngUrl = canvas.toDataURL("image/png");
  canvas.width = 0;
  canvas.height = 0;
  const a = document.createElement("a");
  a.href = pngUrl;
  const safeSlug = (wedding?.title || "ShadiSnap").replace(/[^a-zA-Z0-9]+/g, "_");
  a.download = `${safeSlug}_Royal_Standee_HD.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return pngUrl;
}
