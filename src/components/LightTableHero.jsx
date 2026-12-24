import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, Play, Sparkles, X } from "lucide-react";

// 6 ColorChecker feature categories (clean everyday labels — zero jargon)
const CATEGORIES = [
  { id: "ai", label: "Selfie Face Match", color: "#B57BFF", dark: "#4C1D95" },
  { id: "sel", label: "Album Selection", color: "#FF8A3D", dark: "#9A3412" },
  { id: "qr", label: "QR Standee", color: "#FF5A7A", dark: "#9F1239" },
  { id: "raw", label: "RAW Auto-Sort", color: "#5B9DFF", dark: "#1E40AF" },
  { id: "brand", label: "Your Branding", color: "#2EE6C5", dark: "#115E59" },
  { id: "grow", label: "More Bookings", color: "#4ADE80", dark: "#166534" },
];

// 36 real wedding-studio print cards (6 per category) for the Light Table
const PRINT_CARDS = [
  // Category 0: Selfie Face Match
  { cat: 0, title: "One-Selfie Search", sub: "Guests find all their photos in 1 second", tag: "AI" },
  { cat: 0, title: "Group Photo Match", sub: "Finds faces even in big stage group shots", tag: "AI" },
  { cat: 0, title: "No App Needed", sub: "Works directly in Chrome or Safari", tag: "AI" },
  { cat: 0, title: "Side & Candid Shots", sub: "Catches natural wedding moments cleanly", tag: "AI" },
  { cat: 0, title: "Smart Match Filter", sub: "Only shows photos where the guest appears", tag: "AI" },
  { cat: 0, title: "Instant HD Download", sub: "Guests save photos straight to their phone", tag: "AI" },

  // Category 1: Album Selection
  { cat: 1, title: "Couple Shortlist", sub: "Bride & groom tap hearts on their phone", tag: "ALBUM" },
  { cat: 1, title: "Zero Pen Drives", sub: "No more mailing hard disks back and forth", tag: "ALBUM" },
  { cat: 1, title: "Edit Requests", sub: "Clients note retouching right on the photo", tag: "ALBUM" },
  { cat: 1, title: "Live Selection Count", sub: "See exact shortlisted count in real time", tag: "ALBUM" },
  { cat: 1, title: "Event-Wise Folders", sub: "Haldi, Mehendi, Sangeet & Wedding sorted", tag: "ALBUM" },
  { cat: 1, title: "Lock Final List", sub: "Confirm album picks before printing", tag: "ALBUM" },

  // Category 2: QR Standee
  { cat: 2, title: "Royal Venue QR", sub: "Print-ready standee for wedding tables", tag: "QR" },
  { cat: 2, title: "Couple Name Cover", sub: "Royal wedding welcome screen on every phone", tag: "QR" },
  { cat: 2, title: "1-Click WhatsApp", sub: "Share ready wedding invite in one tap", tag: "QR" },
  { cat: 2, title: "Live Reception Share", sub: "Upload highlights while the wedding is on", tag: "QR" },
  { cat: 2, title: "Scan & Smile", sub: "Guests scan QR at the gate or dining hall", tag: "QR" },
  { cat: 2, title: "Works on Every Phone", sub: "Fast loading on Android and iPhone", tag: "QR" },

  // Category 3: RAW Auto-Sort
  { cat: 3, title: "1-Click .BAT Sorter", sub: "Auto-copies selected RAW files on Windows", tag: "RAW" },
  { cat: 3, title: "Saves 5+ Hours", sub: "No manual searching by IMG_4821 numbers", tag: "RAW" },
  { cat: 3, title: "CR3, NEF & ARW Ready", sub: "Works with Canon, Nikon & Sony RAW files", tag: "RAW" },
  { cat: 3, title: "Fast Batch Upload", sub: "Upload hundreds of wedding photos smoothly", tag: "RAW" },
  { cat: 3, title: "Zero Messy Folders", sub: "Selected photos go neatly into one folder", tag: "RAW" },
  { cat: 3, title: "30-Day Auto Clean", sub: "Free up cloud space after delivery", tag: "RAW" },

  // Category 4: Your Branding
  { cat: 4, title: "Your Studio Name", sub: "Every gallery opens with your own brand", tag: "BRAND" },
  { cat: 4, title: "Custom Watermark", sub: "Add your studio watermark automatically", tag: "BRAND" },
  { cat: 4, title: "Family PIN Lock", sub: "Keep full gallery private with 4-digit PIN", tag: "BRAND" },
  { cat: 4, title: "Private Dashboard", sub: "Passcode-protected studio control room", tag: "BRAND" },
  { cat: 4, title: "Clean Luxury Look", sub: "No clutter, no ads, no third-party logos", tag: "BRAND" },
  { cat: 4, title: "Your Own Link", sub: "Share clean wedding links with every client", tag: "BRAND" },

  // Category 5: More Bookings
  { cat: 5, title: "Book Studio Button", sub: "Guests tap to message your WhatsApp directly", tag: "LEADS" },
  { cat: 5, title: "Guest Lead Capture", sub: "Collect inquiries from every wedding crowd", tag: "LEADS" },
  { cat: 5, title: "Word-of-Mouth Boost", sub: "500 guests see your studio name in one night", tag: "LEADS" },
  { cat: 5, title: "Instagram Growth", sub: "Link your studio Instagram on every gallery", tag: "LEADS" },
  { cat: 5, title: "Premium First Impression", sub: "Stand out from studios using Google Drive", tag: "LEADS" },
  { cat: 5, title: "Built for India", sub: "Simple pricing & direct WhatsApp support", tag: "LEADS" },
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

// Sample pixel coordinates of the crisp "SHADISNAP" logo & camera aperture mark on an offscreen canvas
function buildLogoTargets(targetCount, width, height) {
  const off = document.createElement("canvas");
  const isMobile = width < 680;
  const cw = isMobile ? 220 : 340;
  const ch = isMobile ? 96 : 110;
  off.width = cw;
  off.height = ch;
  const octx = off.getContext("2d");
  octx.clearRect(0, 0, cw, ch);

  // Draw bold geometric "SHADISNAP" wordmark + small aperture diamond above
  octx.fillStyle = "#ffffff";
  octx.textAlign = "center";
  octx.textBaseline = "middle";

  // Small shutter diamond mark above center
  const cx = cw / 2;
  octx.save();
  octx.translate(cx, isMobile ? 18 : 20);
  octx.rotate(Math.PI / 4);
  octx.fillRect(-7, -7, 14, 14);
  octx.clearRect(-3, -3, 6, 6);
  octx.restore();

  // Crisp bold wordmark
  octx.font = `800 ${isMobile ? 34 : 52}px Manrope, system-ui, sans-serif`;
  octx.fillText("SHADISNAP", cx, isMobile ? 60 : 68);

  const imgData = octx.getImageData(0, 0, cw, ch).data;
  const points = [];
  const step = isMobile ? 3 : 4;
  for (let y = 0; y < ch; y += step) {
    for (let x = 0; x < cw; x += step) {
      const alpha = imgData[(y * cw + x) * 4 + 3];
      if (alpha > 110) {
        points.push({
          nx: (x - cw / 2) / (cw / 2), // -1..1
          ny: (y - ch / 2) / (ch / 2), // -1..1
        });
      }
    }
  }

  // Deterministic subsample or pad to exact targetCount
  const spanW = Math.min(width * (isMobile ? 0.86 : 0.66), 760);
  const spanH = spanW * (ch / cw);
  const centerY = height * (isMobile ? 0.43 : 0.44);

  const out = [];
  if (points.length === 0) return out;
  for (let i = 0; i < targetCount; i++) {
    const idx = Math.floor((i * points.length) / targetCount);
    const p = points[idx];
    out.push({
      x: width / 2 + p.nx * (spanW / 2),
      y: centerY + p.ny * (spanH / 2),
      normX: (p.nx + 1) / 2, // 0..1 left-to-right for color bands & gold wave
    });
  }
  // Sort left-to-right so categories form clean color bands across the logo!
  out.sort((a, b) => a.x - b.x || a.y - b.y);
  return out;
}

export default function LightTableHero({ onOpenTrial }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [pickedCard, setPickedCard] = useState(null);
  const progressRef = useRef(0);
  const smoothRef = useRef(0);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const ripplesRef = useRef([]);
  const hoveredCardRef = useRef(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext("2d");
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Build mosaic tile pool (220 tiles on desktop, 130 on mobile)
    const isMobile = () => width < 680;
    let totalTiles = isMobile() ? 132 : 216;
    let tiles = [];
    let logoTargets = [];

    const setupScene = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      totalTiles = isMobile() ? 132 : 216;
      logoTargets = buildLogoTargets(totalTiles, width, height);

      // Hero 6 flagship card anchors around the center headline
      const heroDesktop = [
        [-0.38, -0.25, -0.14],
        [0.38, -0.26, 0.12],
        [-0.41, 0.23, 0.09],
        [0.41, 0.24, -0.09],
        [-0.45, 0.0, 0.05],
        [0.45, 0.01, -0.06],
      ];
      const heroMobile = [
        [-0.34, -0.34, -0.12],
        [0.34, -0.34, 0.11],
        [-0.33, 0.34, 0.08],
        [0.33, 0.34, -0.08],
        [-0.44, 0.0, 0.04],
        [0.44, 0.0, -0.05],
      ];
      const heroCoords = isMobile() ? heroMobile : heroDesktop;

      // Seeded deterministic RNG so layout never jumps on resize
      let seed = 4219;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      const cols = CATEGORIES.length;
      const gridW = Math.min(width * (isMobile() ? 0.88 : 0.72), 920);
      const colGap = gridW / cols;
      const startX = width / 2 - gridW / 2 + colGap / 2;
      const baseBottomY = height * (isMobile() ? 0.74 : 0.72);
      const cardStepY = isMobile() ? 30 : 38;

      tiles = Array.from({ length: totalTiles }, (_, i) => {
        const isPrimaryCard = i < PRINT_CARDS.length;
        const cardData = PRINT_CARDS[i % PRINT_CARDS.length];
        const catIdx = isPrimaryCard ? cardData.cat : Math.floor((i / totalTiles) * cols);
        const cat = CATEGORIES[Math.min(catIdx, cols - 1)];

        // Hero position (first 6 flagship prints frame the headline; others start off-table)
        const isHero = i < 6;
        const hPos = isHero ? heroCoords[i] : [0, 0, 0];
        const heroX = isHero ? width / 2 + hPos[0] * width : width / 2 + (rand() - 0.5) * width * 1.4;
        const heroY = isHero ? height / 2 + hPos[1] * height : -140 - rand() * 320;
        const heroRot = isHero ? hPos[2] : (rand() - 0.5) * 0.8;

        // Messy Pile position (Phase 1: scattered wedding prints on light table)
        const angle = rand() * Math.PI * 2;
        const radiusX = (0.08 + rand() * 0.34) * width;
        const radiusY = (0.06 + rand() * 0.25) * height;
        const pileX = width / 2 + Math.cos(angle) * radiusX;
        const pileY = height * 0.5 + Math.sin(angle) * radiusY;
        const pileRot = (rand() - 0.5) * 0.55;

        // Sorted Column position (Phase 2: 6 color-coded feature columns)
        const rowInCol = i % 6;
        const sortX = startX + catIdx * colGap;
        const sortY = baseBottomY - rowInCol * cardStepY;

        // Logo Mosaic target (Phase 3–5)
        const target = logoTargets[i] || { x: width / 2, y: height / 2, normX: 0.5 };

        return {
          index: i,
          isPrimaryCard,
          isHero,
          cardData,
          catIdx,
          color: cat.color,
          dark: cat.dark,
          heroX,
          heroY,
          heroRot,
          pileX,
          pileY,
          pileRot,
          sortX,
          sortY,
          logoX: target.x,
          logoY: target.y,
          logoNormX: target.normX,
          delay: rand() * 0.14,
          // Live screen box for hover/click hit-testing
          sx: heroX,
          sy: heroY,
          sw: 110,
          sh: 74,
        };
      });
    };

    setupScene();
    window.addEventListener("resize", setupScene);

    const onScroll = () => {
      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      const p = clamp01(-rect.top / scrollable);
      progressRef.current = p;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
      hoveredCardRef.current = -1;
    };

    const onClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const J = smoothRef.current;

      // In Finale / Logo mode: trigger champagne-gold card-flip ripple wave!
      if (J >= 0.72) {
        ripplesRef.current.push({ x: cx, y: cy, t: performance.now() });
        if (ripplesRef.current.length > 5) ripplesRef.current.shift();
        return;
      }

      // In Sorted phase: clicking a print opens its feature preview!
      if (J >= 0.34 && J <= 0.64) {
        for (let i = PRINT_CARDS.length - 1; i >= 0; i--) {
          const t = tiles[i];
          if (!t) continue;
          if (
            cx >= t.sx - t.sw / 2 &&
            cx <= t.sx + t.sw / 2 &&
            cy >= t.sy - t.sh / 2 &&
            cy <= t.sy + t.sh / 2
          ) {
            setPickedCard({
              ...t.cardData,
              category: CATEGORIES[t.cardData.cat].label,
              color: CATEGORIES[t.cardData.cat].color,
            });
            return;
          }
        }
      }
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);

    const drawRoundedRect = (x, y, w, h, r) => {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    };

    let lastReactSync = 0;

    const render = (now) => {
      rafId = requestAnimationFrame(render);

      // Smooth damped progress interpolation
      smoothRef.current += (progressRef.current - smoothRef.current) * 0.11;
      const J = smoothRef.current;

      // Throttle React state sync to ~20fps for crisp HUD updates without layout churn
      if (now - lastReactSync > 48) {
        lastReactSync = now;
        setProgress(J);
      }

      // Clear background: deep matte camera-body obsidian + warm 5500K light table glow
      ctx.fillStyle = "#08080A";
      ctx.fillRect(0, 0, width, height);

      const lampGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.46,
        20,
        width * 0.5,
        height * 0.46,
        Math.max(width, height) * 0.62
      );
      lampGlow.addColorStop(0, "rgba(233, 204, 142, 0.085)");
      lampGlow.addColorStop(0.45, "rgba(255, 255, 255, 0.025)");
      lampGlow.addColorStop(1, "rgba(8, 8, 10, 0)");
      ctx.fillStyle = lampGlow;
      ctx.fillRect(0, 0, width, height);

      // Subtle studio light-table cross-grid lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.024)";
      ctx.lineWidth = 1;
      const gridStep = isMobile() ? 48 : 72;
      ctx.beginPath();
      for (let gx = (width % gridStep) / 2; gx < width; gx += gridStep) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
      }
      for (let gy = (height % gridStep) / 2; gy < height; gy += gridStep) {
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
      }
      ctx.stroke();

      // Phase transition curves
      const uPile = smoothstep(0.06, 0.28, J);
      const uSort = smoothstep(0.32, 0.52, J);
      const uMosaic = smoothstep(0.58, 0.79, J);
      const uGoldWave = smoothstep(0.79, 0.92, J);

      const mob = isMobile();
      const cardW = mob ? 88 : 132;
      const cardH = mob ? 56 : 82;
      const tileSize = mob ? 9 : 12.5;

      // Track hovered card in sorted phase
      let hoveredIdx = -1;
      if (pointerRef.current.active && J >= 0.34 && J <= 0.64) {
        for (let i = PRINT_CARDS.length - 1; i >= 0; i--) {
          const t = tiles[i];
          if (
            pointerRef.current.x >= t.sx - t.sw / 2 &&
            pointerRef.current.x <= t.sx + t.sw / 2 &&
            pointerRef.current.y >= t.sy - t.sh / 2 &&
            pointerRef.current.y <= t.sy + t.sh / 2
          ) {
            hoveredIdx = i;
            break;
          }
        }
      }
      hoveredCardRef.current = hoveredIdx;
      canvas.style.cursor =
        J >= 0.72 || hoveredIdx >= 0 ? "pointer" : "default";

      // Clean expired ripples
      ripplesRef.current = ripplesRef.current.filter((rp) => now - rp.t < 1500);

      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];

        // Extra mosaic tiles only appear once mosaic transition begins
        if (!t.isPrimaryCard && uMosaic <= 0.01) continue;

        let x = t.heroX;
        let y = t.heroY;
        let rot = t.heroRot;
        let w = cardW;
        let h = cardH;
        let alpha = 1;
        let flipAngle = 0;

        if (t.isPrimaryCard) {
          // 1. Hero -> Pile
          const pT = smoothstep(0.05 + t.delay * 0.6, 0.29 + t.delay * 0.4, J);
          if (!t.isHero) {
            alpha = clamp01(pT * 1.4);
          }
          x = lerp(t.heroX, t.pileX, pT);
          y = lerp(t.heroY, t.pileY, pT);
          rot = lerp(t.heroRot, t.pileRot, pT);

          // Gentle breathing float in hero state
          if (uPile < 0.5 && t.isHero) {
            y += Math.sin(now * 0.0014 + i * 1.3) * 5 * (1 - uPile);
          }

          // 2. Pile -> Sorted Columns
          const sT = smoothstep(0.31 + t.delay * 0.35, 0.52 + t.delay * 0.25, J);
          x = lerp(x, t.sortX, sT);
          y = lerp(y, t.sortY, sT);
          rot = lerp(rot, 0, sT);

          // Hover lift in sorted state
          if (i === hoveredIdx) {
            y -= 14;
          }

          // 3. Sorted Columns -> SHADISNAP Logo Mosaic
          const mT = smoothstep(0.57 + t.delay * 0.35, 0.79 + t.delay * 0.25, J);
          x = lerp(x, t.logoX, mT);
          y = lerp(y, t.logoY, mT);
          w = lerp(cardW, tileSize, mT);
          h = lerp(cardH, tileSize, mT);
        } else {
          // Secondary mosaic tiles fly smoothly out from their category column into the SHADISNAP logo!
          const mT = smoothstep(0.58 + t.delay * 0.4, 0.8 + t.delay * 0.2, J);
          alpha = smoothstep(0.02, 0.3, mT);
          x = lerp(t.sortX, t.logoX, mT);
          y = lerp(t.sortY, t.logoY, mT);
          rot = lerp((i % 2 === 0 ? 1 : -1) * 0.4, 0, mT);
          w = lerp(tileSize * 1.6, tileSize, mT);
          h = lerp(tileSize * 1.6, tileSize, mT);
        }

        // 4. Champagne-Gold Left-to-Right Flip Wave across the assembled logo
        const waveLocal = clamp01((uGoldWave * 1.45) - t.logoNormX * 0.45);
        flipAngle = waveLocal * Math.PI;

        // 5. Interactive Click-to-Ripple & Hover Peek on the assembled logo
        if (uMosaic > 0.85) {
          for (const rp of ripplesRef.current) {
            const dist = Math.hypot(x - rp.x, y - rp.y);
            const age = (now - rp.t) * 0.48;
            const band = Math.abs(dist - age);
            if (band < 72) {
              const strength = 1 - band / 72;
              flipAngle += strength * Math.PI;
              y -= strength * 10;
            }
          }
          if (pointerRef.current.active) {
            const pdist = Math.hypot(x - pointerRef.current.x, y - pointerRef.current.y);
            if (pdist < 64) {
              const boost = 1 - pdist / 64;
              y -= boost * 6;
              flipAngle += boost * 0.55;
            }
          }
        }

        t.sx = x;
        t.sy = y;
        t.sw = w;
        t.sh = h;

        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.rotate(rot);

        const cosFlip = Math.cos(flipAngle);
        const showingGoldBack = cosFlip < 0;
        const scaleX = Math.max(0.08, Math.abs(cosFlip));
        ctx.scale(scaleX, 1);

        const isTileMode = uMosaic > 0.55 || !t.isPrimaryCard;

        if (isTileMode) {
          // Crisp Mosaic Tile (category color front -> champagne gold back)
          if (showingGoldBack) {
            const gGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
            gGrad.addColorStop(0, "#FFF0CC");
            gGrad.addColorStop(0.5, "#E9CC8E");
            gGrad.addColorStop(1, "#C99A4B");
            ctx.fillStyle = gGrad;
            ctx.shadowColor = "rgba(233, 204, 142, 0.35)";
            ctx.shadowBlur = 10;
          } else {
            ctx.fillStyle = t.color;
            ctx.shadowColor = t.color;
            ctx.shadowBlur = 6;
          }
          drawRoundedRect(-w / 2, -h / 2, w, h, 3);
          ctx.fill();
        } else {
          // Full Studio Print Card on Light Table
          ctx.shadowColor =
            i === hoveredIdx ? "rgba(233, 204, 142, 0.35)" : "rgba(0, 0, 0, 0.65)";
          ctx.shadowBlur = i === hoveredIdx ? 26 : 18;
          ctx.shadowOffsetY = i === hoveredIdx ? 12 : 8;

          // Dark print matte frame
          ctx.fillStyle = i === hoveredIdx ? "#1E1E26" : "#14141A";
          drawRoundedRect(-w / 2, -h / 2, w, h, 10);
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          ctx.strokeStyle =
            i === hoveredIdx ? "rgba(233, 204, 142, 0.75)" : "rgba(255, 255, 255, 0.1)";
          ctx.lineWidth = i === hoveredIdx ? 1.5 : 1;
          ctx.stroke();

          // ColorChecker accent strip at top of card
          ctx.fillStyle = t.color;
          drawRoundedRect(-w / 2 + 8, -h / 2 + 8, w - 16, 4, 2);
          ctx.fill();

          // Card text (clean, readable)
          ctx.fillStyle = "#EEEAE2";
          ctx.font = `700 ${mob ? 9.5 : 11.5}px Manrope, system-ui, sans-serif`;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(t.cardData.title, -w / 2 + 10, -h / 2 + 20, w - 20);

          ctx.fillStyle = "#8C8994";
          ctx.font = `500 ${mob ? 8 : 9.5}px Manrope, system-ui, sans-serif`;
          ctx.fillText(t.cardData.tag, -w / 2 + 10, h / 2 - (mob ? 15 : 19));

          // Mini gold status dot
          ctx.fillStyle = t.color;
          ctx.beginPath();
          ctx.arc(w / 2 - 12, h / 2 - (mob ? 11 : 14), 3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // Draw Column Headers cleanly during the Sorted phase
      const headerAlpha =
        smoothstep(0.38, 0.46, J) * (1 - smoothstep(0.56, 0.63, J));
      if (headerAlpha > 0.02) {
        const cols = CATEGORIES.length;
        const gridW = Math.min(width * (mob ? 0.88 : 0.72), 920);
        const colGap = gridW / cols;
        const startX = width / 2 - gridW / 2 + colGap / 2;
        const labelY = height * (mob ? 0.79 : 0.79);

        ctx.save();
        ctx.globalAlpha = headerAlpha;
        ctx.textAlign = "center";
        ctx.font = `700 ${mob ? 9 : 11}px Manrope, system-ui, sans-serif`;
        CATEGORIES.forEach((cat, idx) => {
          const lx = startX + idx * colGap;
          ctx.fillStyle = cat.color;
          ctx.beginPath();
          ctx.arc(lx, labelY - 12, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#CFCBC3";
          ctx.fillText(mob ? cat.label.split(" ")[0] : cat.label, lx, labelY + 2);
        });
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", setupScene);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, []);

  // Computed opacities for text overlays synced to scroll progress
  const heroOpacity = 1 - smoothstep(0.03, 0.14, progress);
  const ch1Opacity =
    smoothstep(0.14, 0.21, progress) * (1 - smoothstep(0.28, 0.34, progress));
  const ch2Opacity =
    smoothstep(0.36, 0.43, progress) * (1 - smoothstep(0.54, 0.6, progress));
  const ch3Opacity =
    smoothstep(0.62, 0.69, progress) * (1 - smoothstep(0.79, 0.85, progress));
  const finaleOpacity = smoothstep(0.86, 0.94, progress);
  const scrollCueOpacity = 1 - smoothstep(0.02, 0.1, progress);

  const visiblePrints = Math.min(36, Math.max(6, Math.round(6 + smoothstep(0.05, 0.3, progress) * 30)));

  return (
    <section
      id="top"
      ref={stageRef}
      aria-label="ShadiSnap Light Table Welcome"
      className="relative h-[430vh] w-full bg-[#08080A]"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Interactive Scroll-Driven Light Table Canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* Studio Light-Table Hairline Ruler & Corner Registration Marks */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <div className="lt-ruler absolute inset-x-0 top-16 h-3 opacity-70" />
          <span className="absolute left-5 top-20 hidden items-center gap-2 text-[11px] font-semibold tracking-wider text-[#807E87] md:flex">
            LIGHT TABLE · <b className="text-[#EEEAE2]">5500 K</b>
          </span>
          <span className="absolute right-5 top-20 hidden items-center gap-2 text-[11px] font-semibold tracking-wider text-[#807E87] md:flex">
            <span className="h-2 w-2 rounded-full bg-[#4ADE80] shadow-[0_0_8px_#4ADE80]" />
            Lamp on
          </span>

          {/* Bottom-left ColorChecker category swatches */}
          <div className="absolute bottom-5 left-5 hidden items-center gap-2 md:flex">
            <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#121216]/85 px-3 py-1.5 backdrop-blur-md">
              {CATEGORIES.map((c) => (
                <span
                  key={c.id}
                  title={c.label}
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
              ))}
              <span className="ml-1.5 text-[11px] font-medium text-[#ABA8B1]">6 tools in one</span>
            </div>
          </div>

          {/* Bottom-right live print counter */}
          <div className="absolute bottom-5 right-5 hidden items-center gap-1 rounded-full border border-white/10 bg-[#121216]/85 px-3 py-1.5 text-[11px] font-semibold text-[#807E87] backdrop-blur-md md:flex">
            <b className="text-[#E9CC8E]">{String(visiblePrints).padStart(2, "0")}</b>
            <span>/ 36 prints</span>
          </div>
        </div>

        {/* PHASE 0: CLEAN WELCOME HERO */}
        <div
          style={{
            opacity: heroOpacity,
            transform: `translateY(${(1 - heroOpacity) * -28}px)`,
            pointerEvents: heroOpacity > 0.25 ? "auto" : "none",
          }}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center px-5 pt-14 text-center"
        >
          <div className="mx-auto max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E9CC8E]/25 bg-[#121216]/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#E9CC8E] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Wedding Photo Sharing & Album Selection
            </div>

            <h1 className="font-editorial text-4xl font-extrabold leading-[1.08] tracking-tight text-[#EEEAE2] sm:text-6xl md:text-[64px]">
              Your whole wedding studio,{" "}
              <span className="frame-word mt-1">
                in one frame.
                <i />
                <i />
                <i />
                <i />
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#ABA8B1] sm:text-lg">
              Guests find their own wedding photos with one selfie. Couples pick album photos on
              their phone. Your studio delivers faster and gets more bookings.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/demo"
                className="btn-champagne inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm shadow-lg"
              >
                <Play className="h-4 w-4 fill-current" />
                Try Live Demo
              </Link>
              <button
                type="button"
                onClick={onOpenTrial}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121216]/85 px-7 py-3.5 text-sm font-semibold text-[#EEEAE2] backdrop-blur-md transition hover:border-[#E9CC8E]/50 hover:text-[#E9CC8E]"
              >
                Start Free Trial
              </button>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs font-semibold text-[#ABA8B1] sm:text-sm">
              <span>
                <b className="text-[#EEEAE2]">99.8%</b> Face Match
              </span>
              <span className="text-white/20">·</span>
              <span>
                <b className="text-[#EEEAE2]">0.3 sec</b> Photo Search
              </span>
              <span className="text-white/20">·</span>
              <span>
                <b className="text-[#EEEAE2]">100%</b> Your Studio Branding
              </span>
            </div>
          </div>
        </div>

        {/* CHAPTER 1: THE PILE */}
        <div
          style={{
            opacity: ch1Opacity,
            transform: `translateY(${(1 - ch1Opacity) * 18}px)`,
          }}
          className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E9CC8E]">01 · The pile</p>
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-[#EEEAE2] sm:text-3xl">
            Thousands of photos, guest messages, album picks, RAW folders.{" "}
            <span className="text-[#ABA8B1]">Every wedding feels like a pile of work.</span>
          </p>
        </div>

        {/* CHAPTER 2: SORTED */}
        <div
          style={{
            opacity: ch2Opacity,
            transform: `translateY(${(1 - ch2Opacity) * 18}px)`,
          }}
          className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E9CC8E]">02 · Sorted</p>
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-[#EEEAE2] sm:text-3xl">
            ShadiSnap gives every part{" "}
            <span className="text-[#E9CC8E]">its own neat place.</span>
          </p>
          <p className="mt-2 text-xs font-medium text-[#ABA8B1]">
            Click any print on the table to see what it does
          </p>
        </div>

        {/* CHAPTER 3: FORMING SHADISNAP */}
        <div
          style={{
            opacity: ch3Opacity,
            transform: `translateY(${(1 - ch3Opacity) * 18}px)`,
          }}
          className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E9CC8E]">
            03 · One studio
          </p>
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-[#EEEAE2] sm:text-3xl">
            Every feature, <span className="text-[#E9CC8E]">working as one.</span>
          </p>
        </div>

        {/* PHASE 5 FINALE: ASSEMBLED GOLD SHADISNAP LOGO */}
        <div
          style={{
            opacity: finaleOpacity,
            transform: `translateY(${(1 - finaleOpacity) * 20}px)`,
            pointerEvents: finaleOpacity > 0.3 ? "auto" : "none",
          }}
          className="pointer-events-none absolute inset-x-0 bottom-14 z-20 px-5 text-center sm:bottom-16"
        >
          <h2 className="font-editorial text-2xl font-extrabold text-[#EEEAE2] sm:text-4xl">
            Everything <span className="text-[#E9CC8E]">in its place.</span>
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#ABA8B1] sm:text-base">
            Photo sharing, couple album selection, and RAW sorting — built for Indian wedding
            photographers.
          </p>
          <p className="mt-3 text-xs font-semibold text-[#E9CC8E]/80">
            Click anywhere on the SHADISNAP logo above to flip the tiles
          </p>
        </div>

        {/* Bottom Scroll Cue */}
        <div
          style={{ opacity: scrollCueOpacity }}
          className="pointer-events-none absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5 text-xs font-semibold text-[#ABA8B1]"
        >
          <span>Scroll to sort</span>
          <ArrowDown className="h-4 w-4 animate-bounce text-[#E9CC8E]" />
        </div>

        {/* Click-to-Inspect Print Popover */}
        {pickedCard && (
          <div className="absolute bottom-20 left-1/2 z-30 w-[92%] max-w-sm -translate-x-1/2 rounded-2xl border border-[#E9CC8E]/35 bg-[#121216]/95 p-4 shadow-2xl backdrop-blur-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: `${pickedCard.color}20`,
                    color: pickedCard.color,
                  }}
                >
                  {pickedCard.category}
                </span>
                <h3 className="mt-2 text-base font-bold text-[#EEEAE2]">{pickedCard.title}</h3>
                <p className="mt-1 text-sm text-[#ABA8B1]">{pickedCard.sub}</p>
              </div>
              <button
                type="button"
                onClick={() => setPickedCard(null)}
                className="rounded-lg p-1 text-[#807E87] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
