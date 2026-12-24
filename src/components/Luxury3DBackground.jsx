import React, { useEffect, useRef } from "react";

// Ultra-Fast Royal Champagne-Gold & Obsidian 3D Bokeh + Aurora Silk Background
// Automatically adapts particle count for buttery 60fps on mobile phones & desktops
export default function Luxury3DBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const isMobile = w < 768;
    const COUNT = isMobile ? 26 : 62;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const orbs = Array.from({ length: COUNT }, () => ({
      x: (Math.random() - 0.5) * w * 1.4,
      y: (Math.random() - 0.5) * h * 1.4,
      z: Math.random() * 1000 + 120,
      r: Math.random() * (isMobile ? 2.6 : 3.2) + 1.0,
      hue: Math.random() > 0.28 ? "gold" : Math.random() > 0.5 ? "rose" : "cyan",
      speed: Math.random() * 0.75 + 0.35,
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e) => {
      if (isMobile) return;
      mouse.tx = (e.clientX / w - 0.5) * 75;
      mouse.ty = (e.clientY / h - 0.5) * 50;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      const cx = w / 2 - mouse.x;
      const cy = h / 2 - mouse.y;
      const fov = 540;

      for (let i = 0; i < orbs.length; i++) {
        const p = orbs[i];
        p.z -= p.speed;
        if (p.z <= 25) {
          p.z = 1120;
          p.x = (Math.random() - 0.5) * w * 1.4;
          p.y = (Math.random() - 0.5) * h * 1.4;
        }
        const scale = fov / p.z;
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;
        const rad = Math.max(0.8, p.r * scale);
        const alpha = Math.min(0.85, (1 - p.z / 1150) * 1.1);

        if (sx >= -40 && sx <= w + 40 && sy >= -40 && sy <= h + 40) {
          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad * 5);
          if (p.hue === "gold") {
            grad.addColorStop(0, `rgba(255, 223, 128, ${alpha})`);
            grad.addColorStop(0.35, `rgba(245, 158, 11, ${alpha * 0.32})`);
            grad.addColorStop(1, "rgba(245, 158, 11, 0)");
          } else if (p.hue === "rose") {
            grad.addColorStop(0, `rgba(251, 113, 133, ${alpha * 0.85})`);
            grad.addColorStop(0.4, `rgba(190, 24, 93, ${alpha * 0.25})`);
            grad.addColorStop(1, "rgba(190, 24, 93, 0)");
          } else {
            grad.addColorStop(0, `rgba(0, 229, 255, ${alpha * 0.85})`);
            grad.addColorStop(0.4, `rgba(14, 165, 233, ${alpha * 0.25})`);
            grad.addColorStop(1, "rgba(0, 229, 255, 0)");
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, rad * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#05070E]">
      {/* Royal Velvet & Champagne Silk Ambient Gradients */}
      <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-amber-500/15 blur-[130px] animate-pulse-soft" />
      <div className="absolute -right-28 top-1/4 h-[460px] w-[460px] rounded-full bg-rose-600/14 blur-[140px] animate-pulse-soft" />
      <div className="absolute bottom-[-60px] left-1/4 h-[380px] w-[380px] rounded-full bg-[#00E5FF]/10 blur-[130px]" />
      <canvas ref={canvasRef} className="relative z-10 h-full w-full" />
      <div className="absolute bottom-[-90px] left-0 right-0 h-[300px] cyber-grid-3d opacity-35" />
    </div>
  );
}
