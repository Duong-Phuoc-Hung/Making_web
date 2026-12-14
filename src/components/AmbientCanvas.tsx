import { useEffect, useRef } from "react";

/**
 * Interactive 60fps volumetric light & subtle architectural mesh canvas.
 * Responds smoothly to mouse position and vertical scroll, pausing automatically
 * when the browser tab is hidden or prefers-reduced-motion is enabled.
 */
export function AmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let rafId = 0;
    let pointerX = 0.5;
    let pointerY = 0.25;
    let smoothX = 0.5;
    let smoothY = 0.25;
    let scrollRatio = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || width <= 0 || height <= 0) return;
      pointerX = event.clientX / width;
      pointerY = event.clientY / height;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const renderFrame = (time: number) => {
      const t = time * 0.00035;
      smoothX += (pointerX - smoothX) * 0.045;
      smoothY += (pointerY - smoothY) * 0.045;

      ctx.clearRect(0, 0, width, height);

      // Warm champagne volumetric orb following subtle orbital + pointer drift
      const goldX = width * (0.28 + smoothX * 0.34 + Math.sin(t) * 0.06);
      const goldY = height * (0.14 + smoothY * 0.22 - scrollRatio * 0.12 + Math.cos(t * 0.8) * 0.05);
      const goldRadius = Math.max(width, height) * 0.46;
      const goldGrad = ctx.createRadialGradient(goldX, goldY, 0, goldX, goldY, goldRadius);
      goldGrad.addColorStop(0, "rgba(223, 193, 139, 0.14)");
      goldGrad.addColorStop(0.45, "rgba(223, 193, 139, 0.04)");
      goldGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = goldGrad;
      ctx.fillRect(0, 0, width, height);

      // Cool sapphire-ice counter-orb for Apple Pro / Linear depth
      const blueX = width * (0.78 - smoothX * 0.26 + Math.cos(t * 0.9) * 0.05);
      const blueY = height * (0.22 + scrollRatio * 0.25 + Math.sin(t * 0.7) * 0.06);
      const blueRadius = Math.max(width, height) * 0.48;
      const blueGrad = ctx.createRadialGradient(blueX, blueY, 0, blueX, blueY, blueRadius);
      blueGrad.addColorStop(0, "rgba(96, 165, 250, 0.12)");
      blueGrad.addColorStop(0.5, "rgba(96, 165, 250, 0.03)");
      blueGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = blueGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle perspective architectural horizon lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.024)";
      ctx.lineWidth = 1;
      const step = 88;
      const offsetY = (scrollRatio * 120) % step;
      ctx.beginPath();
      for (let x = step; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = -offsetY; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      if (!motionQuery.matches && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !motionQuery.matches && !rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    resize();
    onScroll();
    renderFrame(0);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />;
}
