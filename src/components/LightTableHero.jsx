import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, Play, Sparkles, X } from "lucide-react";

// ShadiSnap's own Royal Jewel Palette (Zero Camtom black/yellow copy)
const CATEGORIES = [
  { id: "ai", label: "Face Match", color: "#38BDF8" },       // Electric Sky
  { id: "sel", label: "Album Pick", color: "#F472B6" },      // Royal Rose
  { id: "qr", label: "QR Standee", color: "#FBBF24" },       // Warm Gold
  { id: "raw", label: "RAW Sort", color: "#A78BFA" },        // Nebula Violet
  { id: "grow", label: "Follow & Leads", color: "#34D399" }, // Mint Emerald
];

const PRINT_CARDS = [
  { cat: 0, title: "Selfie Search", sub: "Guests find all their photos in 1 second" },
  { cat: 0, title: "Group Match", sub: "Finds faces even in big stage group shots" },
  { cat: 0, title: "No App Needed", sub: "Opens right in Chrome or Safari" },
  { cat: 0, title: "Candid Shots", sub: "Catches side poses and stage lighting" },
  { cat: 0, title: "Instant Save", sub: "Guests download HD photos in one tap" },

  { cat: 1, title: "Phone Selection", sub: "Couple picks album photos on their phone" },
  { cat: 1, title: "No Pen Drives", sub: "No more sending hard disks back and forth" },
  { cat: 1, title: "Edit Notes", sub: "Couple marks photos for retouching" },
  { cat: 1, title: "Event Folders", sub: "Haldi, Mehendi, Sangeet & Wedding sorted" },
  { cat: 1, title: "Final Lock", sub: "Approve the album list before printing" },

  { cat: 2, title: "Venue QR Card", sub: "Print-ready standee for wedding tables" },
  { cat: 2, title: "Royal Cover", sub: "Grand couple welcome screen on every phone" },
  { cat: 2, title: "WhatsApp Share", sub: "Send ready invite link in one tap" },
  { cat: 2, title: "Live Upload", sub: "Share highlight photos during the wedding" },
  { cat: 2, title: "Scan & Smile", sub: "Works smoothly on Android and iPhone" },

  { cat: 3, title: "1-Click .BAT", sub: "Auto-copies chosen RAW files on Windows" },
  { cat: 3, title: "Saves 5+ Hours", sub: "No manual searching by IMG numbers" },
  { cat: 3, title: "All RAW Types", sub: "Supports Canon, Nikon and Sony RAW files" },
  { cat: 3, title: "Fast Upload", sub: "Upload hundreds of photos smoothly" },
  { cat: 3, title: "Clean Folders", sub: "Selected RAWs go into one neat folder" },

  { cat: 4, title: "Insta Follow Gate", sub: "Guests follow your Instagram before selfie scan" },
  { cat: 4, title: "Google Reviews", sub: "Non-Instagram guests leave a 5-star review" },
  { cat: 4, title: "Your Studio Name", sub: "Your logo appears on every gallery" },
  { cat: 4, title: "Book Button", sub: "Guests tap to message your WhatsApp" },
  { cat: 4, title: "More Bookings", sub: "500 guests see your studio in one night" },
];

// Razor-sharp 5x5 bitmap matrix for "SHADISNAP" (100% crisp at every resolution!)
const FONT_5X5 = {
  S: ["11111", "10000", "11111", "00001", "11111"],
  H: ["10001", "10001", "11111", "10001", "10001"],
  A: ["01110", "10001", "11111", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "11110"],
  I: ["111", "010", "010", "010", "111"],
  N: ["10001", "11001", "10101", "10011", "10001"],
  P: ["11110", "10001", "11110", "10000", "10000"],
};

function buildWordmarkTiles(word, width, height) {
  const mob = width < 680;
  const rows = [];
  let totalCols = 0;
  const gapCols = 1;

  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    const glyph = FONT_5X5[ch];
    if (!glyph) continue;
    rows.push({ glyph, offsetCol: totalCols });
    totalCols += glyph[0].length + (i < word.length - 1 ? gapCols : 0);
  }

  const maxSpanW = Math.min(width * (mob ? 0.9 : 0.78), 920);
  const cell = Math.max(mob ? 6 : 11, Math.min(mob ? 10 : 18, Math.floor(maxSpanW / totalCols)));
  const wordW = totalCols * cell;
  const wordH = 5 * cell;
  const startX = width / 2 - wordW / 2 + cell / 2;
  const startY = height * (mob ? 0.43 : 0.45) - wordH / 2 + cell / 2;

  const pts = [];
  for (const item of rows) {
    for (let r = 0; r < 5; r++) {
      const line = item.glyph[r];
      for (let c = 0; c < line.length; c++) {
        if (line[c] === "1") {
          const gx = item.offsetCol + c;
          pts.push({
            x: startX + gx * cell,
            y: startY + r * cell,
            normX: gx / Math.max(1, totalCols - 1),
            size: Math.max(5, cell - 2.2),
          });
        }
      }
    }
  }
  return pts;
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

export default function LightTableHero({ onOpenTrial }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const heroOverlayRef = useRef(null);
  const ch1Ref = useRef(null);
  const ch2Ref = useRef(null);
  const ch3Ref = useRef(null);
  const finaleRef = useRef(null);
  const cueRef = useRef(null);

  const [pickedCard, setPickedCard] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    let rafId = 0;
    let isVisible = true;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let progressTarget = 0;
    let J = 0;
    let hoveredIdx = -1;
    const pointer = { x: -9999, y: -9999, active: false };
    let ripples = [];
    let tiles = [];
    let stars = [];

    const isMobile = () => width < 680;

    const setupScene = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const mob = isMobile();
      const wordTargets = buildWordmarkTiles("SHADISNAP", width, height);
      const totalTiles = wordTargets.length; // ~132 exact crisp pixels for SHADISNAP!

      const heroDesktop = [
        [-0.39, -0.25, -0.11],
        [0.39, -0.25, 0.11],
        [-0.41, 0.25, 0.08],
        [0.41, 0.25, -0.08],
        [-0.45, 0.0, 0.04],
      ];
      const heroMobile = [
        [-0.34, -0.36, -0.1],
        [0.34, -0.36, 0.1],
        [-0.33, 0.36, 0.07],
        [0.33, 0.36, -0.07],
        [0.0, -0.41, 0.02],
      ];
      const heroCoords = mob ? heroMobile : heroDesktop;

      let seed = 9187;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      // Subtle floating dust particles for weightless "hawa me" feel (super cheap 2px dots)
      stars = Array.from({ length: mob ? 28 : 48 }, () => ({
        x: rand() * width,
        y: rand() * height,
        r: 1 + rand() * 1.5,
        speed: 0.15 + rand() * 0.35,
        phase: rand() * Math.PI * 2,
        color: CATEGORIES[Math.floor(rand() * CATEGORIES.length)].color,
      }));

      const cols = CATEGORIES.length;
      const gridW = Math.min(width * (mob ? 0.9 : 0.72), 880);
      const colGap = gridW / cols;
      const startX = width / 2 - gridW / 2 + colGap / 2;
      const baseBottomY = height * 0.73;
      const cardStepY = mob ? 34 : 42;

      tiles = wordTargets.map((target, i) => {
        const isPrimaryCard = i < PRINT_CARDS.length;
        const cardData = PRINT_CARDS[i % PRINT_CARDS.length];
        const catIdx = isPrimaryCard
          ? cardData.cat
          : Math.min(cols - 1, Math.floor(target.normX * cols));
        const cat = CATEGORIES[catIdx];

        const isHero = i < 5;
        const hPos = isHero ? heroCoords[i] : [0, 0, 0];
        const heroX = isHero
          ? width / 2 + hPos[0] * width
          : width / 2 + (rand() - 0.5) * width * 1.25;
        const heroY = isHero ? height / 2 + hPos[1] * height : -120 - rand() * 200;
        const heroRot = isHero ? hPos[2] : (rand() - 0.5) * 0.55;

        const angle = rand() * Math.PI * 2;
        const pileX = width / 2 + Math.cos(angle) * (0.08 + rand() * 0.33) * width;
        const pileY = height * 0.52 + Math.sin(angle) * (0.06 + rand() * 0.22) * height;
        const pileRot = (rand() - 0.5) * 0.45;

        const rowInCol = i % 5;
        const sortX = startX + catIdx * colGap;
        const sortY = baseBottomY - rowInCol * cardStepY;

        return {
          index: i,
          isPrimaryCard,
          isHero,
          cardData,
          catIdx,
          color: cat.color,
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
          tileSize: target.size,
          floatPhase: rand() * Math.PI * 2,
          delay: rand() * 0.12,
          sx: heroX,
          sy: heroY,
          sw: 110,
          sh: 68,
        };
      });
    };

    setupScene();
    window.addEventListener("resize", setupScene);

    const onScroll = () => {
      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      progressTarget = clamp01(-rect.top / scrollable);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !rafId) rafId = requestAnimationFrame(render);
      },
      { threshold: 0.01 }
    );
    observer.observe(stage);

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
      hoveredIdx = -1;
    };
    const onClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      if (J >= 0.72) {
        ripples.push({ x: cx, y: cy, t: performance.now() });
        if (ripples.length > 4) ripples.shift();
        return;
      }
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

    const updateOverlay = (el, op, yShift = 0, allowPointer = false) => {
      if (!el) return;
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0)`;
      if (allowPointer) el.style.pointerEvents = op > 0.25 ? "auto" : "none";
    };

    const render = (now) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(render);

      J += (progressTarget - J) * 0.13;

      const heroOp = 1 - smoothstep(0.03, 0.14, J);
      const ch1Op = smoothstep(0.14, 0.21, J) * (1 - smoothstep(0.28, 0.34, J));
      const ch2Op = smoothstep(0.36, 0.43, J) * (1 - smoothstep(0.55, 0.61, J));
      const ch3Op = smoothstep(0.63, 0.7, J) * (1 - smoothstep(0.8, 0.86, J));
      const finOp = smoothstep(0.86, 0.94, J);
      const cueOp = 1 - smoothstep(0.02, 0.1, J);

      updateOverlay(heroOverlayRef.current, heroOp, (1 - heroOp) * -24, true);
      updateOverlay(ch1Ref.current, ch1Op, (1 - ch1Op) * 14);
      updateOverlay(ch2Ref.current, ch2Op, (1 - ch2Op) * 14);
      updateOverlay(ch3Ref.current, ch3Op, (1 - ch3Op) * 14);
      updateOverlay(finaleRef.current, finOp, (1 - finOp) * 16, false);
      updateOverlay(cueRef.current, cueOp, 0);

      // Weightless deep cosmic sapphire + drifting aurora glow (zero shadowBlur!)
      ctx.fillStyle = "#050816";
      ctx.fillRect(0, 0, width, height);

      const driftX = Math.sin(now * 0.0004) * width * 0.08;
      const driftY = Math.cos(now * 0.0003) * height * 0.06;

      const orb1 = ctx.createRadialGradient(
        width * 0.35 + driftX,
        height * 0.38 + driftY,
        10,
        width * 0.35 + driftX,
        height * 0.38 + driftY,
        Math.max(width, height) * 0.45
      );
      orb1.addColorStop(0, "rgba(56, 189, 248, 0.13)");
      orb1.addColorStop(0.5, "rgba(124, 58, 237, 0.06)");
      orb1.addColorStop(1, "rgba(5, 8, 22, 0)");
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, width, height);

      const orb2 = ctx.createRadialGradient(
        width * 0.68 - driftX,
        height * 0.62 - driftY,
        10,
        width * 0.68 - driftX,
        height * 0.62 - driftY,
        Math.max(width, height) * 0.42
      );
      orb2.addColorStop(0, "rgba(244, 114, 182, 0.10)");
      orb2.addColorStop(0.5, "rgba(251, 191, 36, 0.05)");
      orb2.addColorStop(1, "rgba(5, 8, 22, 0)");
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, width, height);

      // Gentle floating stardust ("hawa me")
      for (let s = 0; s < stars.length; s++) {
        const st = stars[s];
        const sy = (st.y - now * 0.015 * st.speed + height * 10) % height;
        const sx = st.x + Math.sin(now * 0.0008 + st.phase) * 12;
        ctx.globalAlpha = 0.25 + 0.25 * Math.sin(now * 0.002 + st.phase);
        ctx.fillStyle = st.color;
        ctx.fillRect(sx, sy, st.r * 2, st.r * 2);
      }
      ctx.globalAlpha = 1;

      const uPile = smoothstep(0.06, 0.28, J);
      const uMosaic = smoothstep(0.57, 0.8, J);
      const uGoldWave = smoothstep(0.8, 0.93, J);

      const mob = isMobile();
      const cardW = mob ? 86 : 134;
      const cardH = mob ? 54 : 78;

      hoveredIdx = -1;
      if (pointer.active && J >= 0.34 && J <= 0.64) {
        for (let i = PRINT_CARDS.length - 1; i >= 0; i--) {
          const t = tiles[i];
          if (
            pointer.x >= t.sx - t.sw / 2 &&
            pointer.x <= t.sx + t.sw / 2 &&
            pointer.y >= t.sy - t.sh / 2 &&
            pointer.y <= t.sy + t.sh / 2
          ) {
            hoveredIdx = i;
            break;
          }
        }
      }
      canvas.style.cursor = J >= 0.72 || hoveredIdx >= 0 ? "pointer" : "default";

      ripples = ripples.filter((rp) => now - rp.t < 1300);

      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        if (!t.isPrimaryCard && uMosaic <= 0.02) continue;

        let x = t.heroX;
        let y = t.heroY;
        let rot = t.heroRot;
        let w = cardW;
        let h = cardH;
        let alpha = 1;

        // Soft weightless floating bobbing ("hawa me")
        const floatY = Math.sin(now * 0.0018 + t.floatPhase) * 6;

        if (t.isPrimaryCard) {
          const pT = smoothstep(0.05 + t.delay * 0.5, 0.29 + t.delay * 0.4, J);
          if (!t.isHero) alpha = clamp01(pT * 1.5);
          x = lerp(t.heroX, t.pileX, pT);
          y = lerp(t.heroY, t.pileY, pT);
          rot = lerp(t.heroRot, t.pileRot, pT);

          const sT = smoothstep(0.31 + t.delay * 0.35, 0.52 + t.delay * 0.25, J);
          x = lerp(x, t.sortX, sT);
          y = lerp(y, t.sortY, sT);
          rot = lerp(rot, 0, sT);

          if (i === hoveredIdx) y -= 14;

          const mT = smoothstep(0.57 + t.delay * 0.35, 0.8 + t.delay * 0.2, J);
          x = lerp(x, t.logoX, mT);
          y = lerp(y, t.logoY, mT);
          w = lerp(cardW, t.tileSize, mT);
          h = lerp(cardH, t.tileSize, mT);

          // Weightless levitation stronger before logo lock, subtle breathing on assembled logo
          y += floatY * lerp(1, 0.25, mT);
        } else {
          const mT = smoothstep(0.58 + t.delay * 0.35, 0.81 + t.delay * 0.19, J);
          alpha = smoothstep(0.02, 0.32, mT);
          x = lerp(t.sortX, t.logoX, mT);
          y = lerp(t.sortY, t.logoY, mT) + floatY * 0.25;
          rot = 0;
          w = t.tileSize;
          h = t.tileSize;
        }

        // Diagonal Shimmer Flip Wave across "SHADISNAP"
        const waveLocal = clamp01(uGoldWave * 1.45 - t.logoNormX * 0.45);
        let flipAngle = waveLocal * Math.PI;

        if (uMosaic > 0.85) {
          for (const rp of ripples) {
            const dist = Math.hypot(x - rp.x, y - rp.y);
            const age = (now - rp.t) * 0.5;
            const band = Math.abs(dist - age);
            if (band < 72) {
              const s = 1 - band / 72;
              flipAngle += s * Math.PI;
              y -= s * 10;
            }
          }
          if (pointer.active) {
            const pdist = Math.hypot(x - pointer.x, y - pointer.y);
            if (pdist < 62) {
              const boost = 1 - pdist / 62;
              y -= boost * 6;
              flipAngle += boost * 0.6;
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
        if (rot !== 0) ctx.rotate(rot);

        const cosFlip = Math.cos(flipAngle);
        const showingFlipped = cosFlip < 0;
        const scaleX = Math.max(0.1, Math.abs(cosFlip));
        if (scaleX < 0.99) ctx.scale(scaleX, 1);

        if (uMosaic > 0.55 || !t.isPrimaryCard) {
          // Crisp ShadiSnap gradient tiles: Cyan -> Gold -> Rose across the wordmark!
          if (showingFlipped) {
            ctx.fillStyle =
              t.logoNormX < 0.34
                ? "#38BDF8"
                : t.logoNormX < 0.68
                ? "#FBBF24"
                : "#F472B6";
          } else {
            ctx.fillStyle = t.color;
          }
          ctx.fillRect(-w / 2, -h / 2, w, h);
        } else {
          // Sleek floating glass card (zero shadowBlur!)
          ctx.fillStyle = i === hoveredIdx ? "#172554" : "#0F172A";
          ctx.fillRect(-w / 2, -h / 2, w, h);

          ctx.strokeStyle = i === hoveredIdx ? t.color : "rgba(148, 163, 184, 0.24)";
          ctx.lineWidth = i === hoveredIdx ? 1.8 : 1;
          ctx.strokeRect(-w / 2, -h / 2, w, h);

          ctx.fillStyle = t.color;
          ctx.fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, 3.5);

          ctx.fillStyle = "#F8FAFC";
          ctx.font = `700 ${mob ? 9.5 : 11.5}px Manrope, system-ui, sans-serif`;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(t.cardData.title, -w / 2 + 9, -h / 2 + 20, w - 18);

          ctx.fillStyle = "#94A3B8";
          ctx.font = `500 ${mob ? 7.5 : 9}px Manrope, system-ui, sans-serif`;
          ctx.fillText(CATEGORIES[t.cardData.cat].label, -w / 2 + 9, h / 2 - (mob ? 15 : 18));
        }
        ctx.restore();
      }

      // Column headers during Sorted phase
      const headerAlpha =
        smoothstep(0.38, 0.46, J) * (1 - smoothstep(0.56, 0.63, J));
      if (headerAlpha > 0.02) {
        const cols = CATEGORIES.length;
        const gridW = Math.min(width * (mob ? 0.9 : 0.72), 880);
        const colGap = gridW / cols;
        const startX = width / 2 - gridW / 2 + colGap / 2;
        const labelY = height * 0.8;

        ctx.save();
        ctx.globalAlpha = headerAlpha;
        ctx.textAlign = "center";
        ctx.font = `700 ${mob ? 9.5 : 11.5}px Manrope, system-ui, sans-serif`;
        CATEGORIES.forEach((cat, idx) => {
          const lx = startX + idx * colGap;
          ctx.fillStyle = cat.color;
          ctx.beginPath();
          ctx.arc(lx, labelY - 12, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#E2E8F0";
          ctx.fillText(cat.label, lx, labelY + 2);
        });
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", setupScene);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <section
      id="top"
      ref={stageRef}
      aria-label="ShadiSnap Welcome"
      className="relative h-[370vh] w-full bg-[#050816]"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* PHASE 0: WELCOME HERO */}
        <div
          ref={heroOverlayRef}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center px-5 pt-14 text-center"
        >
          <div className="mx-auto max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#0B1228]/85 px-4 py-1.5 text-xs font-semibold text-[#7DD3FC]">
              <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
              Smart Wedding Photo Delivery & Studio Growth
            </div>

            <h1 className="font-editorial text-4xl font-extrabold leading-[1.08] tracking-tight text-[#F8FAFC] sm:text-6xl">
              Your whole wedding studio,{" "}
              <span className="frame-word mt-1">
                in one frame.
                <i />
                <i />
                <i />
                <i />
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              Guests follow your studio and find their photos with one selfie. Couples pick album
              photos on their phone. You sort RAW files in one click.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/demo"
                className="btn-royal inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm shadow-lg"
              >
                <Play className="h-4 w-4 fill-current" />
                Try Live Demo
              </Link>
              <button
                type="button"
                onClick={onOpenTrial}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0B1228]/80 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#38BDF8]/60 hover:text-[#7DD3FC]"
              >
                Start Free Trial
              </button>
            </div>
          </div>
        </div>

        {/* CHAPTER 1 */}
        <div
          ref={ch1Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#38BDF8]">01 · Before</p>
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-white sm:text-3xl">
            Thousands of photos, guest calls, and messy RAW folders.
          </p>
        </div>

        {/* CHAPTER 2 */}
        <div
          ref={ch2Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FBBF24]">02 · Sorted</p>
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-white sm:text-3xl">
            Every studio task floats cleanly into its own place.
          </p>
          <p className="mt-1.5 text-xs text-[#94A3B8]">Click any card to read more</p>
        </div>

        {/* CHAPTER 3 */}
        <div
          ref={ch3Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F472B6]">03 · One Name</p>
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-white sm:text-3xl">
            Every tool comes together as one.
          </p>
        </div>

        {/* FINALE TEXT UNDER THE PIXEL-ASSEMBLED "SHADISNAP" WORDMARK */}
        <div
          ref={finaleRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 bottom-14 z-20 px-5 text-center sm:bottom-16"
        >
          <p className="text-lg font-extrabold text-white sm:text-2xl">
            Everything in its place.
          </p>
          <p className="mt-1.5 text-xs font-semibold text-[#7DD3FC] sm:text-sm">
            Click anywhere on the SHADISNAP letters above to flip the tiles
          </p>
        </div>

        {/* Scroll Cue */}
        <div
          ref={cueRef}
          className="pointer-events-none absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 text-xs font-semibold text-[#94A3B8]"
        >
          <span>Scroll down</span>
          <ArrowDown className="h-4 w-4 animate-bounce text-[#38BDF8]" />
        </div>

        {/* Click-to-Inspect Card Popover */}
        {pickedCard && (
          <div className="absolute bottom-20 left-1/2 z-30 w-[92%] max-w-sm -translate-x-1/2 rounded-2xl border border-[#38BDF8]/40 bg-[#0B1228]/95 p-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{ backgroundColor: `${pickedCard.color}22`, color: pickedCard.color }}
                >
                  {pickedCard.category}
                </span>
                <h3 className="mt-2 text-base font-bold text-white">{pickedCard.title}</h3>
                <p className="mt-1 text-sm text-[#94A3B8]">{pickedCard.sub}</p>
              </div>
              <button
                type="button"
                onClick={() => setPickedCard(null)}
                className="rounded-lg p-1 text-[#94A3B8] hover:bg-white/10 hover:text-white"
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
