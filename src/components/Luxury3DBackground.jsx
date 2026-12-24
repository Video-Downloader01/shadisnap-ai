import React, { useEffect, useRef } from "react";

// 60fps 3D Depth Particle Starfield + Golden Wedding Bokeh Canvas Background
export default function Luxury3DBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const COUNT = Math.min(85, Math.floor((w * h) / 16000));
    const particles = Array.from({ length: COUNT }, () => ({
      x: (Math.random() - 0.5) * w * 1.4,
      y: (Math.random() - 0.5) * h * 1.4,
      z: Math.random() * 1100 + 100,
      r: Math.random() * 2.4 + 0.9,
      gold: Math.random() > 0.42,
      speed: Math.random() * 1.1 + 0.45,
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e) => {
      mouse.tx = (e.clientX / w - 0.5) * 90;
      mouse.ty = (e.clientY / h - 0.5) * 60;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      const cx = w / 2 - mouse.x;
      const cy = h / 2 - mouse.y;
      const fov = 560;

      const projected = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.z -= p.speed;
        if (p.z <= 20) {
          p.z = 1180;
          p.x = (Math.random() - 0.5) * w * 1.4;
          p.y = (Math.random() - 0.5) * h * 1.4;
        }
        const scale = fov / p.z;
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;
        const rad = Math.max(0.6, p.r * scale);
        const alpha = Math.min(0.88, (1 - p.z / 1200) * 1.15);

        if (sx >= -30 && sx <= w + 30 && sy >= -30 && sy <= h + 30) {
          projected.push({ sx, sy, alpha, gold: p.gold });

          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad * 4.5);
          if (p.gold) {
            grad.addColorStop(0, `rgba(255, 213, 79, ${alpha})`);
            grad.addColorStop(0.4, `rgba(245, 158, 11, ${alpha * 0.35})`);
            grad.addColorStop(1, "rgba(255, 213, 79, 0)");
          } else {
            grad.addColorStop(0, `rgba(0, 229, 255, ${alpha})`);
            grad.addColorStop(0.4, `rgba(56, 189, 248, ${alpha * 0.3})`);
            grad.addColorStop(1, "rgba(0, 229, 255, 0)");
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, rad * 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle 3D constellation lines between nearby bright particles
      ctx.lineWidth = 0.7;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = dx * dx + dy * dy;
          if (dist < 13500) {
            const lineAlpha = (1 - dist / 13500) * 0.16;
            ctx.strokeStyle = projected[i].gold
              ? `rgba(255, 213, 79, ${lineAlpha})`
              : `rgba(0, 229, 255, ${lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.stroke();
          }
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
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div className="absolute -left-28 -top-28 h-[420px] w-[420px] rounded-full bg-[#00E5FF]/14 blur-[130px] animate-pulse-soft" />
      <div className="absolute -right-28 top-1/4 h-[460px] w-[460px] rounded-full bg-[#FFD54F]/14 blur-[140px] animate-pulse-soft" />
      <div className="absolute bottom-[-80px] left-0 right-0 h-[340px] cyber-grid-3d opacity-45" />
    </div>
  );
}
