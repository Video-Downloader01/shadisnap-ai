import QRCode from "qrcode";
// Browser HD Compression, 1-Click AI Light/Exposure Auto-Fix, Watermark Export,
// Lightroom Filter Copy, Windows .BAT Auto-Sort Generator,
// Studio-Logo Branded QR & 1200x1800 Royal Wedding Standee Poster PNG Exporter

export function compressToHD(file, maxWidth = 1600, quality = 0.86) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve({ dataUrl, width: w, height: h });
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// 1-Click Auto Light & Exposure Balance (Fixes Dark/Underexposed & Overexposed Photos in Browser!)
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
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

// Generates a watermarked copy when Studio Watermark is ON
export function applyStudioWatermark(dataUrl, studioName) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-0.35);
      const fontSize = Math.max(26, Math.round(canvas.width * 0.048));
      ctx.font = `700 ${fontSize}px Inter, sans-serif`;
      ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
      ctx.textAlign = "center";
      const label = `${studioName.toUpperCase()}  •  PREVIEW`;
      for (let y = -canvas.height; y <= canvas.height; y += fontSize * 3.8) {
        ctx.fillText(label, 0, y);
      }
      ctx.restore();
      resolve(canvas.toDataURL("image/jpeg", 0.88));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

// Copies comma-separated filenames for 1-second Adobe Lightroom search filter
export function buildLightroomFilterString(photos) {
  return photos
    .map((p) => p.fileName.replace(/\.[^.]+$/, ""))
    .join(", ");
}

// Generates a real Windows .BAT script that photographers double-click inside their RAW folder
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

// Generates High-Error-Correction (H) QR Code with Studio's OWN Uploaded Logo in Center (falls back to SS monogram)
export async function generateBrandedQR(url, size = 580, logoUrl = "", fallbackText = "SS") {
  const baseQr = await QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#070B14", light: "#FFFFFF" },
  });

  const [qrImg, studioLogo] = await Promise.all([
    loadImageSafe(baseQr),
    loadImageSafe(logoUrl),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (qrImg) ctx.drawImage(qrImg, 0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const outerR = Math.round(size * 0.145);
  const innerR = Math.round(size * 0.122);

  // Crisp white circular shield
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  if (studioLogo) {
    // Draw uploaded Studio Logo clipped in a luxury circle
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

    // Gold ring around studio logo
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(4, Math.round(size * 0.008));
    ctx.strokeStyle = "#F59E0B";
    ctx.stroke();
  } else {
    // Luxury Obsidian + Gold-Cyan SS Monogram fallback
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
    ctx.font = `900 ${Math.round(innerR * 0.92)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((fallbackText || "SS").slice(0, 3), cx, cy + 2);
    ctx.restore();
  }

  return canvas.toDataURL("image/png");
}

// 1200x1800 HD Printable Royal Wedding QR Standee Poster PNG (LED Frame / A4 Ready!)
export async function downloadLuxuryStandeePNG({
  qrUrl,
  studio,
  wedding,
  theme = "maharaja-maroon",
  subtitle = "",
}) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue if font API unavailable
    }
  }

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
      accent2: "#F59E0B",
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
      accent2: "#00E5FF",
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
      accent2: "#9F1239",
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

  // Rich vertical gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, p.bgTop);
  bg.addColorStop(0.5, p.bgMid);
  bg.addColorStop(1, p.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Ambient bokeh / royal spotlight glows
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

  // Double Royal Frame Border
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 213, 79, 0.45)";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 32);
  ctx.stroke();

  // Corner Ornamental Flourishes (4 corners)
  const drawCorner = (x, y, sx, sy) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 72);
    ctx.quadraticCurveTo(0, 0, 72, 0);
    ctx.stroke();
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(24, 24, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawCorner(76, 76, 1, 1);
  drawCorner(W - 76, 76, -1, 1);
  drawCorner(76, H - 76, 1, -1);
  drawCorner(W - 76, H - 76, -1, -1);

  // Studio Logo (Top Center) + Studio Name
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

  // Studio Name in bold Royal Serif
  ctx.fillStyle = p.studioText;
  ctx.font = `800 72px "Playfair Display", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(studio?.name || "ShadiSnap Studio", W / 2, topY + 26);

  // City Pill Banner
  const cityLabel = (studio?.city || wedding?.city || "India").toUpperCase();
  ctx.font = `800 30px Inter, sans-serif`;
  const cityW = Math.max(260, ctx.measureText(cityLabel).width + 90);
  drawRoundedRect(ctx, W / 2 - cityW / 2, topY + 76, cityW, 56, 28);
  ctx.fillStyle = p.cityBg;
  ctx.fill();
  ctx.fillStyle = p.cityText;
  ctx.fillText(cityLabel, W / 2, topY + 105);

  // Contact / WhatsApp Number
  const phoneClean = (studio?.whatsapp || "").replace(/\D/g, "");
  const phoneDisplay = phoneClean ? `Cont. No. +${phoneClean}` : studio?.instagram || "AI Wedding Gallery";
  ctx.fillStyle = p.accent;
  ctx.font = `700 34px Inter, sans-serif`;
  ctx.fillText(phoneDisplay, W / 2, topY + 170);

  // Big Crisp White QR Card with Colored Royal Border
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

  // Ornate Couple Name Calligraphy Ribbon (Inspired by Reference Standee)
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

  // Couple Title in Royal Script ("Great Vibes")
  const coupleText = `♥  ${wedding?.title || "Rahul weds Anjali"}  ♥`;
  ctx.fillStyle = p.coupleText;
  let scriptSize = 86;
  ctx.font = `400 ${scriptSize}px "Great Vibes", cursive`;
  while (ctx.measureText(coupleText).width > ribbonW - 90 && scriptSize > 48) {
    scriptSize -= 4;
    ctx.font = `400 ${scriptSize}px "Great Vibes", cursive`;
  }
  ctx.fillText(coupleText, W / 2, ribbonY + ribbonH / 2 + 6);

  // Secondary Subtitle / Date Ribbon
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

  // Scan Instructions & ShadiSnap AI Footer
  ctx.fillStyle = p.accent;
  ctx.font = `800 32px Inter, sans-serif`;
  ctx.fillText("SCAN QR  •  TAKE 1 SELFIE  •  GET YOUR HD PHOTOS", W / 2, H - 142);

  ctx.fillStyle = p.footerText;
  ctx.font = `600 24px Inter, sans-serif`;
  ctx.fillText("Powered by ShadiSnap AI", W / 2, H - 92);

  const pngUrl = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = pngUrl;
  const safeSlug = (wedding?.title || "ShadiSnap").replace(/[^a-zA-Z0-9]+/g, "_");
  a.download = `${safeSlug}_Royal_Standee_HD.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return pngUrl;
}
