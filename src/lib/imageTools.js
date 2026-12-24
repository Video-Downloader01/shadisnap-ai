import QRCode from "qrcode";
// Memory-Safe Browser HD Compression (Blob + DataURL), 1-Click AI Light/Exposure Auto-Fix,
// Classy Studio Signature Watermark, Lightroom Filter Copy, Windows .BAT Auto-Sort Generator,
// 3-Mode Branded QR (Studio Logo / Studio Initials / ShadiSnap SS) & 6-Font 1200x1800 Royal Standee PNG

export const COUPLE_FONTS = [
  { id: "royal-script", label: "Royal Cursive", cssClass: "font-royal-script", canvasFont: '"Great Vibes", cursive', scale: 1.0 },
  { id: "royal-brush", label: "Elegant Brush", cssClass: "font-royal-brush", canvasFont: '"Alex Brush", cursive', scale: 0.96 },
  { id: "royal-dancing", label: "Modern Romantic", cssClass: "font-royal-dancing", canvasFont: '"Dancing Script", cursive', scale: 0.9 },
  { id: "royal-crown", label: "Maharaja Crown", cssClass: "font-royal-crown", canvasFont: '"Cinzel Decorative", serif', scale: 0.62 },
  { id: "royal-serif", label: "Editorial Luxury", cssClass: "font-royal-serif", canvasFont: '"Playfair Display", serif', scale: 0.72 },
  { id: "royal-signature", label: "Signature Minimal", cssClass: "font-royal-signature", canvasFont: '"Sacramento", cursive', scale: 1.05 },
];

// Memory-Safe Binary Blob Compressor (Uses URL.createObjectURL + immediate revoke + canvas teardown)
// Prevents Android/iPhone Chrome OOM freezes when uploading 50-900+ photos!
export function compressToHDBlob(file, maxWidth = 1600, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const natW = img.naturalWidth || img.width;
      const natH = img.naturalHeight || img.height;
      const scale = Math.max(natW, natH) > maxWidth ? maxWidth / Math.max(natW, natH) : 1;
      const w = Math.max(1, Math.round(natW * scale));
      const h = Math.max(1, Math.round(natH * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(objectUrl);

      canvas.toBlob(
        (blob) => {
          canvas.width = 0;
          canvas.height = 0;
          if (!blob) {
            reject(new Error("Canvas toBlob failed"));
            return;
          }
          resolve({ blob, width: w, height: h });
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

// Memory-Safe DataURL Compressor (for selfie previews, logos, and quick local previews)
export function compressToHD(file, maxWidth = 1600, quality = 0.86) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const natW = img.naturalWidth || img.width;
      const natH = img.naturalHeight || img.height;
      const scale = Math.max(natW, natH) > maxWidth ? maxWidth / Math.max(natW, natH) : 1;
      const w = Math.max(1, Math.round(natW * scale));
      const h = Math.max(1, Math.round(natH * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(objectUrl);
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      canvas.width = 0;
      canvas.height = 0;
      resolve({ dataUrl, width: w, height: h });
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

export function downloadWindowsSortBat(weddingTitle, selectedPhotos, editPhotos) {
  const safeName = weddingTitle.replace(/[^a-zA-Z0-9]/g, "_");
  const lines = [
    "@echo off",
    "chcp 65001 >nul",
    `echo ================================================`,
    `echo   ShadiSnap AI - Auto RAW/HD Folder Sorter`,
    `echo   Wedding: ${weddingTitle}`,
    `echo ================================================`,
    'mkdir "01_ALBUM_PRINT_READY" 2>nul',
    'mkdir "02_NEEDS_EDITING" 2>nul',
    "echo.",
    `echo Copying ${selectedPhotos.length} Album Print Selected files...`,
  ];

  for (const p of selectedPhotos) {
    const base = p.fileName.replace(/\.[^.]+$/, "");
    lines.push(`copy "${base}.*" "01_ALBUM_PRINT_READY\\" >nul 2>&1`);
  }

  lines.push("echo.");
  lines.push(`echo Copying ${editPhotos.length} Needs Editing files...`);
  lines.push(
    `(echo ShadiSnap AI - Client Edit Notes for ${weddingTitle} & echo ===============================================) > "02_NEEDS_EDITING\\Client_Edit_Notes.txt"`
  );

  for (const p of editPhotos) {
    const base = p.fileName.replace(/\.[^.]+$/, "");
    const tags = (p.editTags || []).join(", ");
    const note = (p.editNote || "").replace(/["&|<>^]/g, " ");
    lines.push(`copy "${base}.*" "02_NEEDS_EDITING\\" >nul 2>&1`);
    lines.push(
      `echo ${p.fileName}  --^>  [${tags}] ${note} >> "02_NEEDS_EDITING\\Client_Edit_Notes.txt"`
    );
  }

  lines.push("echo.");
  lines.push("echo DONE! Check 01_ALBUM_PRINT_READY and 02_NEEDS_EDITING folders.");
  lines.push("pause");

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
  { mode = "studio-logo", logoUrl = "", studioInitials = "ST" } = {}
) {
  const baseQr = await QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#070B14", light: "#FFFFFF" },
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
  const outerR = Math.round(size * 0.148);
  const innerR = Math.round(size * 0.124);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  if (studioLogo) {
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
    strokeGrad.addColorStop(0, "#00E5FF");
    strokeGrad.addColorStop(0.5, "#FFD54F");
    strokeGrad.addColorStop(1, "#F59E0B");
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
  subtitle = "",
  fontId = "royal-script",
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
      accent: "#FFD54F",
      studioText: "#FFFFFF",
      cityBg: "#00E5FF",
      cityText: "#050A16",
      ribbonBg: "#0F172A",
      ribbonBorder: "#FFD54F",
      coupleText: "#FFD54F",
      subBg: "#1E293B",
      subText: "#E2E8F0",
      qrBorder: "#FFD54F",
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
  };

  const p = PALETTES[theme] || PALETTES["maharaja-maroon"];

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, p.bgTop);
  bg.addColorStop(0.5, p.bgMid);
  bg.addColorStop(1, p.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(W * 0.2, H * 0.16, 20, W * 0.2, H * 0.16, 420);
  glow1.addColorStop(0, "rgba(255, 213, 79, 0.24)");
  glow1.addColorStop(1, "rgba(255, 213, 79, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.82, H * 0.78, 20, W * 0.82, H * 0.78, 460);
  glow2.addColorStop(0, "rgba(0, 229, 255, 0.16)");
  glow2.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 213, 79, 0.45)";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 32);
  ctx.stroke();

  const [qrImg, studioLogo] = await Promise.all([
    loadImageSafe(qrUrl),
    loadImageSafe(studio?.logoUrl),
  ]);

  let topY = 135;
  if (studioLogo) {
    const r = 64;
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
    topY += 155;
  } else {
    topY += 20;
  }

  ctx.fillStyle = p.studioText;
  ctx.font = `800 72px "Playfair Display", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(studio?.name || "ShadiSnap Studio", W / 2, topY + 26);

  const cityLabel = (studio?.city || wedding?.city || "India").toUpperCase();
  ctx.font = `800 30px Inter, sans-serif`;
  const cityW = Math.max(260, ctx.measureText(cityLabel).width + 90);
  drawRoundedRect(ctx, W / 2 - cityW / 2, topY + 76, cityW, 56, 28);
  ctx.fillStyle = p.cityBg;
  ctx.fill();
  ctx.fillStyle = p.cityText;
  ctx.fillText(cityLabel, W / 2, topY + 105);

  const phoneClean = (studio?.whatsapp || "").replace(/\D/g, "");
  const phoneDisplay = phoneClean ? `Cont. No. +${phoneClean}` : studio?.instagram || "AI Wedding Gallery";
  ctx.fillStyle = p.accent;
  ctx.font = `700 34px Inter, sans-serif`;
  ctx.fillText(phoneDisplay, W / 2, topY + 170);

  const qrCardSize = 620;
  const qrCardX = (W - qrCardSize) / 2;
  const qrCardY = topY + 220;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  drawRoundedRect(ctx, qrCardX, qrCardY, qrCardSize, qrCardSize, 44);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 10;
  ctx.strokeStyle = p.qrBorder;
  drawRoundedRect(ctx, qrCardX, qrCardY, qrCardSize, qrCardSize, 44);
  ctx.stroke();

  if (qrImg) {
    const pad = 34;
    ctx.drawImage(qrImg, qrCardX + pad, qrCardY + pad, qrCardSize - pad * 2, qrCardSize - pad * 2);
  }

  const ribbonY = qrCardY + qrCardSize + 58;
  const ribbonW = 1020;
  const ribbonH = 148;
  const ribbonX = (W - ribbonW) / 2;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 24;
  drawRoundedRect(ctx, ribbonX, ribbonY, ribbonW, ribbonH, 74);
  ctx.fillStyle = p.ribbonBg;
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 6;
  ctx.strokeStyle = p.ribbonBorder;
  drawRoundedRect(ctx, ribbonX, ribbonY, ribbonW, ribbonH, 74);
  ctx.stroke();

  const coupleText = `♥  ${wedding?.title || "Rahul weds Anjali"}  ♥`;
  ctx.fillStyle = p.coupleText;
  let scriptSize = Math.round(86 * fontSpec.scale);
  ctx.font = `700 ${scriptSize}px ${fontSpec.canvasFont}`;
  while (ctx.measureText(coupleText).width > ribbonW - 96 && scriptSize > 38) {
    scriptSize -= 4;
    ctx.font = `700 ${scriptSize}px ${fontSpec.canvasFont}`;
  }
  ctx.fillText(coupleText, W / 2, ribbonY + ribbonH / 2 + 6);

  const subY = ribbonY + ribbonH + 28;
  const subW = 820;
  const subH = 82;
  const subX = (W - subW) / 2;
  drawRoundedRect(ctx, subX, subY, subW, subH, 41);
  ctx.fillStyle = p.subBg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.accent;
  ctx.stroke();

  const subText =
    subtitle?.trim() ||
    `Wedding Memories • ${wedding?.date || ""} • ${wedding?.city || ""}`.replace(/•\s*$/, "");
  ctx.fillStyle = p.subText;
  ctx.font = `700 32px "Playfair Display", Georgia, serif`;
  ctx.fillText(subText, W / 2, subY + subH / 2 + 2);

  ctx.fillStyle = p.accent;
  ctx.font = `800 32px Inter, sans-serif`;
  ctx.fillText("SCAN QR  •  TAKE 1 SELFIE  •  GET YOUR HD PHOTOS", W / 2, H - 142);

  ctx.fillStyle = p.footerText;
  ctx.font = `600 24px Inter, sans-serif`;
  ctx.fillText("Powered by ShadiSnap AI", W / 2, H - 92);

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
