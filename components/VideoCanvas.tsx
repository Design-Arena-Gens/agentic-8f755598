"use client";

import { useEffect, useRef } from "react";
import { useVideoStore } from "@/lib/store";

type Particle = { x: number; y: number; vx: number; vy: number; size: number };

export default function VideoCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { setCanvas, settings } = useVideoStore();

  useEffect(() => {
    const canvas = canvasRef.current!;
    setCanvas(canvas);
    return () => setCanvas(null);
  }, [setCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let running = true;

    // Fit canvas element to container while keeping configured internal resolution
    const resize = () => {
      // CSS size via container; internal buffer via settings
      const parent = canvas.parentElement!;
      const rect = parent.getBoundingClientRect();
      const aspect = settings.width / settings.height;
      let w = rect.width;
      let h = w / aspect;
      if (h > rect.height) {
        h = rect.height;
        w = h * aspect;
      }
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      // Internal resolution
      canvas.width = settings.width;
      canvas.height = settings.height;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    // Particles
    const particles: Particle[] = [];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    for (let i = 0; i < settings.particles; i++) {
      particles.push({
        x: Math.random() * settings.width,
        y: Math.random() * settings.height,
        vx: rand(-0.2, 0.2) * (settings.width / 1920),
        vy: rand(-0.2, 0.2) * (settings.height / 1080),
        size: rand(0.5, 2.0) * (settings.width / 1920)
      });
    }

    const draw = (t: number) => {
      if (!running) return;
      const time = t / 1000;
      const { width: W, height: H } = canvas;

      // Background gradient animated
      const gx = (Math.sin(time * 0.4) * 0.3 + 0.5) * W;
      const gy = (Math.cos(time * 0.3) * 0.3 + 0.5) * H;
      const grd = ctx.createRadialGradient(gx, gy, Math.min(W, H) * 0.1, W / 2, H / 2, Math.max(W, H) * 0.9);
      grd.addColorStop(0, `${settings.bg1}33`);
      grd.addColorStop(1, `${settings.bg2}05`);
      ctx.fillStyle = "#0b0f14";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      // Particles
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `${settings.bg2}AA`;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Text
      const fontSize = settings.fontSize * (W / 1920);
      ctx.font = `800 ${fontSize}px Inter, ui-sans-serif, system-ui, -apple-system`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const glow = 25 * (W / 1920);
      const wobbleX = Math.sin(time * 1.2) * (W * 0.004);
      const wobbleY = Math.cos(time * 0.8) * (H * 0.004);
      ctx.shadowBlur = glow;
      ctx.shadowColor = settings.bg1;
      ctx.fillStyle = settings.textColor;
      ctx.fillText(settings.text, W / 2 + wobbleX, H / 2 + wobbleY);
      ctx.shadowBlur = 0;

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [settings.width, settings.height, settings.fontSize, settings.bg1, settings.bg2, settings.text, settings.textColor, settings.particles]);

  return (
    <div className="canvasWrap">
      <canvas ref={canvasRef} />
    </div>
  );
}

