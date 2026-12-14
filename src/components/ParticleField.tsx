"use client";

import React, { useEffect, useRef } from "react";

interface ParticleFieldProps {
  /** Number of particles on a standard desktop viewport */
  count?: number;
  /** Maximum distance in px to draw subtle constellation links */
  linkDistance?: number;
  /** Visual intensity */
  opacity?: number;
  /** Light or dark surface tuning */
  theme?: "light" | "dark";
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  pulsePhase: number;
  hue: "emerald" | "lime";
}

export function ParticleField({
  count = 46,
  linkDistance = 125,
  opacity = 0.85,
  theme = "light",
  className = "",
}: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationId = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    function initParticles(w: number, h: number) {
      const scaledCount = Math.max(
        18,
        Math.min(count, Math.round((w * h) / 28000))
      );
      particles = Array.from({ length: scaledCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28 - 0.04,
        r: Math.random() * 1.4 + 0.85,
        alpha: Math.random() * 0.45 + 0.25,
        pulsePhase: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.35 ? "emerald" : "lime",
      }));
    }

    function resize() {
      if (!canvas) return;
      const parent = canvas.parentElement;
      const rect = parent
        ? parent.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };

      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);

      initParticles(width, height);
    }

    resize();

    const resizeObserver = new ResizeObserver(() => resize());
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    let tick = 0;

    function render() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      tick += 0.015;

      // Update positions & draw subtle links
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        // Draw delicate telemetry links between nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistance * linkDistance) {
            const dist = Math.sqrt(distSq);
            const linkAlpha =
              (1 - dist / linkDistance) *
              (theme === "light" ? 0.16 : 0.12) *
              opacity;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle =
              theme === "light"
                ? `rgba(4, 120, 87, ${linkAlpha.toFixed(3)})`
                : `rgba(16, 185, 129, ${linkAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      // Draw glowing green particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const pulse = 0.75 + 0.25 * Math.sin(tick + p.pulsePhase);
        const alpha = p.alpha * pulse * opacity;

        const rgb =
          theme === "light"
            ? p.hue === "emerald"
              ? "4, 120, 87"
              : "5, 150, 105"
            : p.hue === "emerald"
              ? "16, 185, 129"
              : "200, 255, 46";

        // Soft outer halo
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
        grad.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.65).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Crisp bright core
        ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, alpha * 1.25).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(render);
      }
    }

    render();

    return () => {
      window.cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, [count, linkDistance, opacity, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 ${className}`}
    />
  );
}
