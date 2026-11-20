// React Bits–style "Click Spark": little lines burst out where you tap.
import { useCallback, useEffect, useRef } from "react";

export default function ClickSpark({
  children,
  className = "",
  sparkColor = "#fb7185",
  sparkSize = 10,
  sparkRadius = 18,
  sparkCount = 8,
  duration = 400,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const sparks = useRef([]);
  const frame = useRef(0);

  // Keep the canvas the same size as the wrapper
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = wrap.getBoundingClientRect();
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const draw = useCallback(
    (now) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      sparks.current = sparks.current.filter((s) => {
        const t = (now - s.start) / duration;
        if (t >= 1) return false;
        const eased = t * (2 - t); // ease-out
        const dist = eased * sparkRadius;
        const len = sparkSize * (1 - eased);
        const x1 = s.x + dist * Math.cos(s.angle);
        const y1 = s.y + dist * Math.sin(s.angle);
        const x2 = s.x + (dist + len) * Math.cos(s.angle);
        const y2 = s.y + (dist + len) * Math.sin(s.angle);
        ctx.strokeStyle = sparkColor;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });

      if (sparks.current.length) frame.current = requestAnimationFrame(draw);
    },
    [duration, sparkColor, sparkRadius, sparkSize]
  );

  const onPointerDown = (e) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();
    for (let i = 0; i < sparkCount; i++) {
      sparks.current.push({ x, y, angle: (2 * Math.PI * i) / sparkCount, start: now });
    }
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(draw);
  };

  return (
    <div ref={wrapRef} className={`relative ${className}`} onPointerDown={onPointerDown}>
      {children}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-50" />
    </div>
  );
}
