import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, Play, Sparkles, X } from "lucide-react";

// ShadiSnap's own Royal Wedding Studio Color Palette (NOT black/yellow copy)
const CATEGORIES = [
  { id: "ai", label: "Face Match", color: "#38BDF8" },       // Electric Sky Cyan
  { id: "sel", label: "Album Pick", color: "#FB7185" },      // Royal Rose
  { id: "qr", label: "QR Standee", color: "#F5C77A" },       // Imperial Gold
  { id: "raw", label: "RAW Sort", color: "#A78BFA" },        // Soft Violet
  { id: "brand", label: "Your Brand", color: "#2DD4BF" },    // Emerald Teal
];

// 25 crisp wedding-studio feature cards (5 per category — clean & ultra-fast)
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

  { cat: 4, title: "Your Studio Name", sub: "Your logo appears on every gallery" },
  { cat: 4, title: "Auto Watermark", sub: "Protect photos with your studio mark" },
  { cat: 4, title: "Family PIN", sub: "Keep full album private with 4-digit PIN" },
  { cat: 4, title: "Book Button", sub: "Guests tap to message your WhatsApp" },
  { cat: 4, title: "More Bookings", sub: "500 guests see your studio in one night" },
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

// Build clean geometric shutter-frame + ring targets around the center SHADISNAP reveal
function buildEmblemTargets(count, width, height) {
  const mob = width < 680;
  const cx = width / 2;
  const cy = height * (mob ? 0.44 : 0.46);
  const rx = Math.min(width * (mob ? 0.4 : 0.27), 340);
  const ry = mob ? 86 : 108;

  const out = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    // Arrange tiles into a sleek rounded camera-frame border around the center wordmark
    const perimeter = 2 * (rx * 2 + ry * 2);
    let d = t * perimeter;
    let x = cx;
    let y = cy;
    if (d < rx * 2) {
      x = cx - rx + d;
      y = cy - ry;
    } else if (d < rx * 2 + ry * 2) {
      d -= rx * 2;
      x = cx + rx;
      y = cy - ry + d;
    } else if (d < rx * 4 + ry * 2) {
      d -= rx * 2 + ry * 2;
      x = cx + rx - d;
      y = cy + ry;
    } else {
      d -= rx * 4 + ry * 2;
      x = cx - rx;
      y = cy + ry - d;
    }
    out.push({
      x,
      y,
      normX: clamp01((x - (cx - rx)) / (rx * 2)),
    });
  }
  return out;
}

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
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5); // Cap DPR at 1.5 for guaranteed 60fps

    let progressTarget = 0;
    let J = 0;
    let hoveredIdx = -1;
    const pointer = { x: -9999, y: -9999, active: false };
    let ripples = [];
    let tiles = [];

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
      const totalTiles = mob ? 56 : 84;
      const emblemTargets = buildEmblemTargets(totalTiles, width, height);

      const heroDesktop = [
        [-0.39, -0.24, -0.12],
        [0.39, -0.25, 0.11],
        [-0.41, 0.24, 0.08],
        [0.41, 0.24, -0.08],
        [-0.45, 0.0, 0.04],
      ];
      const heroMobile = [
        [-0.34, -0.35, -0.1],
        [0.34, -0.35, 0.1],
        [-0.33, 0.35, 0.07],
        [0.33, 0.35, -0.07],
        [0.0, -0.4, 0.02],
      ];
      const heroCoords = mob ? heroMobile : heroDesktop;

      let seed = 7919;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      const cols = CATEGORIES.length;
      const gridW = Math.min(width * (mob ? 0.9 : 0.7), 860);
      const colGap = gridW / cols;
      const startX = width / 2 - gridW / 2 + colGap / 2;
      const baseBottomY = height * 0.72;
      const cardStepY = mob ? 34 : 42;

      tiles = Array.from({ length: totalTiles }, (_, i) => {
        const isPrimaryCard = i < PRINT_CARDS.length;
        const cardData = PRINT_CARDS[i % PRINT_CARDS.length];
        const catIdx = isPrimaryCard ? cardData.cat : i % cols;
        const cat = CATEGORIES[catIdx];

        const isHero = i < 5;
        const hPos = isHero ? heroCoords[i] : [0, 0, 0];
        const heroX = isHero ? width / 2 + hPos[0] * width : width / 2 + (rand() - 0.5) * width * 1.2;
        const heroY = isHero ? height / 2 + hPos[1] * height : -120 - rand() * 200;
        const heroRot = isHero ? hPos[2] : (rand() - 0.5) * 0.6;

        const angle = rand() * Math.PI * 2;
        const pileX = width / 2 + Math.cos(angle) * (0.08 + rand() * 0.32) * width;
        const pileY = height * 0.52 + Math.sin(angle) * (0.06 + rand() * 0.22) * height;
        const pileRot = (rand() - 0.5) * 0.48;

        const rowInCol = i % 5;
        const sortX = startX + catIdx * colGap;
        const sortY = baseBottomY - rowInCol * cardStepY;

        const target = emblemTargets[i] || { x: width / 2, y: height / 2, normX: 0.5 };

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

    // Pause animation loop completely when user scrolls past the hero (0% CPU!)
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(render);
        }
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
      if (allowPointer) {
        el.style.pointerEvents = op > 0.25 ? "auto" : "none";
      }
    };

    const render = (now) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(render);

      // Smooth damped interpolation — zero React setState!
      J += (progressTarget - J) * 0.14;

      // Update text overlays directly via DOM refs (zero React re-renders)
      const heroOp = 1 - smoothstep(0.03, 0.14, J);
      const ch1Op = smoothstep(0.14, 0.21, J) * (1 - smoothstep(0.28, 0.34, J));
      const ch2Op = smoothstep(0.36, 0.43, J) * (1 - smoothstep(0.55, 0.61, J));
      const ch3Op = smoothstep(0.63, 0.7, J) * (1 - smoothstep(0.79, 0.85, J));
      const finOp = smoothstep(0.84, 0.93, J);
      const cueOp = 1 - smoothstep(0.02, 0.1, J);

      updateOverlay(heroOverlayRef.current, heroOp, (1 - heroOp) * -22, true);
      updateOverlay(ch1Ref.current, ch1Op, (1 - ch1Op) * 14);
      updateOverlay(ch2Ref.current, ch2Op, (1 - ch2Op) * 14);
      updateOverlay(ch3Ref.current, ch3Op, (1 - ch3Op) * 14);
      updateOverlay(finaleRef.current, finOp, (1 - finOp) * 16, true);
      updateOverlay(cueRef.current, cueOp, 0);

      // Deep Royal Sapphire-Midnight background (fast flat fill + 1 simple radial glow)
      ctx.fillStyle = "#060914";
      ctx.fillRect(0, 0, width, height);

      const bgGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        10,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.55
      );
      bgGlow.addColorStop(0, "rgba(56, 189, 248, 0.08)");
      bgGlow.addColorStop(0.5, "rgba(245, 199, 122, 0.04)");
      bgGlow.addColorStop(1, "rgba(6, 9, 20, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const uPile = smoothstep(0.06, 0.28, J);
      const uMosaic = smoothstep(0.58, 0.79, J);
      const uGoldWave = smoothstep(0.78, 0.92, J);

      const mob = isMobile();
      const cardW = mob ? 86 : 132;
      const cardH = mob ? 52 : 76;
      const tileSize = mob ? 9 : 12;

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

      // ZERO shadowBlur inside loop -> guaranteed 60fps on every laptop & phone!
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        if (!t.isPrimaryCard && uMosaic <= 0.02) continue;

        let x = t.heroX;
        let y = t.heroY;
        let rot = t.heroRot;
        let w = cardW;
        let h = cardH;
        let alpha = 1;

        if (t.isPrimaryCard) {
          const pT = smoothstep(0.05 + t.delay * 0.5, 0.29 + t.delay * 0.4, J);
          if (!t.isHero) alpha = clamp01(pT * 1.5);
          x = lerp(t.heroX, t.pileX, pT);
          y = lerp(t.heroY, t.pileY, pT);
          rot = lerp(t.heroRot, t.pileRot, pT);

          if (uPile < 0.5 && t.isHero) {
            y += Math.sin(now * 0.0014 + i * 1.3) * 4.5 * (1 - uPile);
          }

          const sT = smoothstep(0.31 + t.delay * 0.35, 0.52 + t.delay * 0.25, J);
          x = lerp(x, t.sortX, sT);
          y = lerp(y, t.sortY, sT);
          rot = lerp(rot, 0, sT);

          if (i === hoveredIdx) y -= 12;

          const mT = smoothstep(0.57 + t.delay * 0.35, 0.79 + t.delay * 0.25, J);
          x = lerp(x, t.logoX, mT);
          y = lerp(y, t.logoY, mT);
          w = lerp(cardW, tileSize, mT);
          h = lerp(cardH, tileSize, mT);
        } else {
          const mT = smoothstep(0.58 + t.delay * 0.35, 0.8 + t.delay * 0.2, J);
          alpha = smoothstep(0.02, 0.3, mT);
          x = lerp(t.sortX, t.logoX, mT);
          y = lerp(t.sortY, t.logoY, mT);
          rot = 0;
          w = tileSize;
          h = tileSize;
        }

        const waveLocal = clamp01(uGoldWave * 1.45 - t.logoNormX * 0.45);
        let flipAngle = waveLocal * Math.PI;

        if (uMosaic > 0.85) {
          for (const rp of ripples) {
            const dist = Math.hypot(x - rp.x, y - rp.y);
            const age = (now - rp.t) * 0.48;
            const band = Math.abs(dist - age);
            if (band < 70) {
              const s = 1 - band / 70;
              flipAngle += s * Math.PI;
              y -= s * 9;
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
        const showingGold = cosFlip < 0;
        const scaleX = Math.max(0.1, Math.abs(cosFlip));
        if (scaleX < 0.99) ctx.scale(scaleX, 1);

        if (uMosaic > 0.55 || !t.isPrimaryCard) {
          ctx.fillStyle = showingGold ? "#F5C77A" : t.color;
          ctx.fillRect(-w / 2, -h / 2, w, h);
        } else {
          // Crisp flat card (fast fill + border, zero shadowBlur lag)
          ctx.fillStyle = i === hoveredIdx ? "#16213E" : "#0D152B";
          ctx.fillRect(-w / 2, -h / 2, w, h);

          ctx.strokeStyle =
            i === hoveredIdx ? "#F5C77A" : "rgba(148, 163, 184, 0.2)";
          ctx.lineWidth = i === hoveredIdx ? 1.5 : 1;
          ctx.strokeRect(-w / 2, -h / 2, w, h);

          // Category top bar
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

      // Column labels during Sorted phase
      const headerAlpha =
        smoothstep(0.38, 0.46, J) * (1 - smoothstep(0.56, 0.63, J));
      if (headerAlpha > 0.02) {
        const cols = CATEGORIES.length;
        const gridW = Math.min(width * (mob ? 0.9 : 0.7), 860);
        const colGap = gridW / cols;
        const startX = width / 2 - gridW / 2 + colGap / 2;
        const labelY = height * 0.79;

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
      className="relative h-[360vh] w-full bg-[#060914]"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* PHASE 0: CLEAN WELCOME HERO */}
        <div
          ref={heroOverlayRef}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center px-5 pt-14 text-center"
        >
          <div className="mx-auto max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#F5C77A]/30 bg-[#0D152B]/90 px-4 py-1.5 text-xs font-semibold text-[#F5C77A]">
              <Sparkles className="h-3.5 w-3.5" />
              Wedding Photo Sharing & Album Selection
            </div>

            <h1 className="font-editorial text-4xl font-extrabold leading-[1.1] tracking-tight text-[#F8FAFC] sm:text-6xl">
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
              Guests find their wedding photos with one selfie. Couples pick album photos on their
              phone. You sort RAW files in one click.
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
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0D152B]/85 px-7 py-3.5 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#F5C77A]/60 hover:text-[#F5C77A]"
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
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-[#F8FAFC] sm:text-3xl">
            Thousands of photos, WhatsApp messages, and messy RAW folders.
          </p>
        </div>

        {/* CHAPTER 2 */}
        <div
          ref={ch2Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5C77A]">02 · Sorted</p>
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-[#F8FAFC] sm:text-3xl">
            ShadiSnap puts every task in its own neat place.
          </p>
          <p className="mt-1.5 text-xs text-[#94A3B8]">Click any card to read more</p>
        </div>

        {/* CHAPTER 3 */}
        <div
          ref={ch3Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-24 z-20 px-5 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FB7185]">03 · Together</p>
          <p className="mx-auto mt-2 max-w-xl text-xl font-bold text-[#F8FAFC] sm:text-3xl">
            Every wedding tool, working as one.
          </p>
        </div>

        {/* FINALE: CRISP CENTER SHADISNAP WORDMARK INSIDE THE ANIMATED TILE FRAME */}
        <div
          ref={finaleRef}
          style={{ opacity: 0, pointerEvents: "none" }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-5 text-center"
        >
          <div className="mb-14 sm:mb-10">
            <div className="text-shimmer-gold font-editorial text-4xl font-black tracking-[0.14em] sm:text-6xl">
              SHADISNAP
            </div>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.28em] text-[#94A3B8]">
              Smart Wedding Studio Platform
            </p>
          </div>
          <p className="mt-16 max-w-md text-sm font-medium text-[#CBD5E1] sm:mt-20 sm:text-base">
            Everything sorted. Click the border tiles to flip them.
          </p>
        </div>

        {/* Scroll Cue */}
        <div
          ref={cueRef}
          className="pointer-events-none absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 text-xs font-semibold text-[#94A3B8]"
        >
          <span>Scroll down</span>
          <ArrowDown className="h-4 w-4 animate-bounce text-[#F5C77A]" />
        </div>

        {/* Click-to-Inspect Card Popover */}
        {pickedCard && (
          <div className="absolute bottom-20 left-1/2 z-30 w-[92%] max-w-sm -translate-x-1/2 rounded-2xl border border-[#F5C77A]/40 bg-[#0D152B]/95 p-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{ backgroundColor: `${pickedCard.color}22`, color: pickedCard.color }}
                >
                  {pickedCard.category}
                </span>
                <h3 className="mt-2 text-base font-bold text-[#F8FAFC]">{pickedCard.title}</h3>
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
