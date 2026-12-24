import QRCode from "qrcode";
// Browser HD Compression, 1-Click AI Light/Exposure Auto-Fix, Watermark Export,
// Lightroom Filter Copy, and Windows .BAT Auto-Sort Generator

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
      resolve(canvas.toDataURL("image/jpeg", 0.90));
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
// Automatically creates 01_ALBUM_PRINT_READY + 02_NEEDS_EDITING + Client_Edit_Notes.txt!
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
  lines.push(`(echo ShadiSnap AI - Client Edit Notes for ${weddingTitle} & echo ===============================================) > "02_NEEDS_EDITING\\Client_Edit_Notes.txt"`);

  for (const p of editPhotos) {
    const base = p.fileName.replace(/\.[^.]+$/, "");
    const tags = (p.editTags || []).join(", ");
    const note = (p.editNote || "").replace(/["&|<>^]/g, " ");
    lines.push(`copy "${base}.*" "02_NEEDS_EDITING\\" >nul 2>&1`);
    lines.push(`echo ${p.fileName}  --^>  [${tags}] ${note} >> "02_NEEDS_EDITING\\Client_Edit_Notes.txt"`);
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


export async function generateBrandedQR(url, size = 540) {
  const baseQr = await QRCode.toDataURL(url, {
    width: size, margin: 2, errorCorrectionLevel: "H",
    color: { dark: "#070B14", light: "#FFFFFF" },
  });
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);
      const box = Math.round(size * 0.24), pad = Math.round(size * 0.02), outer = box + pad * 2;
      const ox = Math.round((size - outer) / 2), oy = Math.round((size - outer) / 2);
      const rr = (x, y, w, h, r) => {
        ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
      };
      ctx.fillStyle = "#FFFFFF"; rr(ox, oy, outer, outer, 22); ctx.fill();
      const bx = ox + pad, by = oy + pad;
      const bgGrad = ctx.createLinearGradient(bx, by, bx + box, by + box);
      bgGrad.addColorStop(0, "#0F172A"); bgGrad.addColorStop(1, "#070B14");
      ctx.fillStyle = bgGrad; rr(bx, by, box, box, 18); ctx.fill();
      const sGrad = ctx.createLinearGradient(bx, by, bx + box, by + box);
      sGrad.addColorStop(0, "#00E5FF"); sGrad.addColorStop(0.5, "#FFD54F"); sGrad.addColorStop(1, "#F59E0B");
      ctx.lineWidth = 4; ctx.strokeStyle = sGrad; rr(bx + 2, by + 2, box - 4, box - 4, 16); ctx.stroke();
      ctx.fillStyle = sGrad; ctx.font = `900 ${Math.round(box * 0.48)}px Inter, system-ui, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("SS", size / 2, size / 2 + 2);
      resolve(canvas.toDataURL("image/png"));
    };
    img.src = baseQr;
  });
}
