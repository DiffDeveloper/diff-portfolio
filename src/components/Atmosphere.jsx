import { useEffect, useRef } from "react";

const count = 10;

// Pointer events update the target only. The spring chain sleeps once it settles.
export function PointerLight() {
  const layer = useRef(null);
  useEffect(() => {
    const root = layer.current;
    const media = window.matchMedia(
      "(any-pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const [halo, ...dots] = root.children;
    const points = dots.map(() => ({ x: 0, y: 0 }));
    let x, y, frame, last, moved;
    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      root.classList.remove("active");
    }
    function tick(t) {
      const dt = Math.min(50, Math.max(1, t - last));
      last = t;
      const mix = 1 - Math.exp(-dt / 32);
      const fade = Math.min(1, Math.max(0, (540 - (t - moved)) / 320));
      let tx = x,
        ty = y;
      for (let i = 0; i < count; i++) {
        const p = points[i];
        p.x += (tx - p.x) * mix;
        p.y += (ty - p.y) * mix;
        const size = 1 - i / (count + 1);
        dots[i].style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${size})`;
        dots[i].style.opacity = size * fade;
        tx = p.x;
        ty = p.y;
      }
      halo.style.transform = `translate3d(${points[3].x}px,${points[3].y}px,0)`;
      if (fade > 0) frame = requestAnimationFrame(tick);
      else hide();
    }
    function move(event) {
      if (
        !media.matches ||
        event.pointerType !== "mouse" ||
        event.target.closest("input, textarea, [role=dialog], dialog")
      ) {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      moved = performance.now();
      if (frame) return;
      last = moved - 16;
      for (const p of points) {
        p.x = x;
        p.y = y;
      }
      root.classList.add("active");
      frame = requestAnimationFrame(tick);
    }
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("blur", hide);
    media.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("blur", hide);
      media.removeEventListener("change", hide);
    };
  }, []);
  return (
    <div ref={layer} aria-hidden="true" className="pointer-light">
      <div className="pointer-halo" />
      {Array.from({ length: count }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}

export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="haze" />
      <svg viewBox="0 0 1440 720" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id="thread" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop stopColor="white" stopOpacity=".3" />
            <stop offset=".24" stopColor="white" stopOpacity="0" />
            <stop offset=".4" stopColor="white" stopOpacity=".04" />
            <stop offset=".59" stopColor="white" stopOpacity=".72" />
            <stop offset=".8" stopColor="white" stopOpacity=".14" />
            <stop offset=".94" stopColor="white" stopOpacity=".8" />
            <stop offset="1" stopColor="white" stopOpacity=".45" />
          </linearGradient>
          <path
            id="ribbon"
            d="M-40 414 C242 525 320 650 651 508 S1003 394 1190 279 S1375 100 1510 161"
          />
        </defs>
        <g stroke="url(#thread)">
          <use href="#ribbon" className="outer-glow" strokeWidth="48" />
          <use href="#ribbon" className="inner-glow" strokeWidth="9" />
          <use href="#ribbon" strokeWidth="1.25" />
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              opacity={0.24 - i * 0.013}
              strokeWidth=".8"
              d={`M-40 ${430 - i * 7} C242 525 320 ${690 + i * 7} 651 ${510 + i * 4} S1003 ${310 - i * 12} 1190 279 S1375 ${100 + i * 8} 1510 ${157 - i * 9}`}
            />
          ))}
          <path opacity=".38" d="M400 510 C735 680 861 117 1164 233 S1392 87 1490 15" />
        </g>
      </svg>
      {Array.from({ length: 52 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 61.8 + 3) % 100) + "%",
            top: ((i * i * 17.4 + 13) % 91) + 4 + "%",
            animationDelay: -(i % 9) + "s",
          }}
        />
      ))}
    </div>
  );
}
