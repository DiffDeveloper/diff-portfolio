import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

import { drawChrome, samples } from "./chrome";
import { chromeGL } from "./chromeGL";

const { cos, sin } = Math;
const forms = [
  {
    name: "Trefoil",
    count: 340,
    radius: 0.76,
    tilt: [0.14, -0.14, -0.36],
    point: (t) => [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.15 * sin(3 * t)],
  },
  {
    name: "Orbit",
    count: 320,
    radius: 0.91,
    tilt: [-0.56, 0.18, -0.3],
    point: (t) => [2.42 * cos(t), 2.42 * sin(t), 1.16 * cos(3 * t)],
  },
  {
    name: "Infinity",
    count: 320,
    radius: 0.85,
    tilt: [0.32, 0.16, -0.52],
    point: (t) => [3 * sin(t), 1.52 * sin(2 * t), 1.13 * cos(t)],
  },
];

const motionQuery = "(prefers-reduced-motion: reduce)";

export default function Sculpture() {
  const surface = useRef(null);
  const gpuCanvas = useRef(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia(motionQuery).matches);
  const playback = useRef(null);
  const form = forms[index];

  useEffect(() => {
    const media = window.matchMedia(motionQuery);
    const change = () => setPaused(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    const el = surface.current;
    const points = samples(form);
    // Reuse the WebGL context when switching shapes.
    const canvas = (gpuCanvas.current ??= document.createElement("canvas"));
    const fallback = document.createElement("canvas");
    const init = () => {
      const renderer = chromeGL(canvas, points, form.tilt);
      el.replaceChildren(renderer ? canvas : fallback);
      return renderer;
    };
    let renderer = init();
    let visible = false,
      stopped = true,
      drag = null;
    let frame = 0,
      last = 0,
      resumeAt = 0,
      phase = 0;
    let pitch = 0,
      yaw = 0;
    const page = el.closest("#home");
    const canRun = () => visible && !document.hidden && !page.inert;
    function draw(time) {
      frame = 0;
      if (!canRun()) return;
      const auto = !stopped && !drag && time >= resumeAt;
      // The CPU fallback uses a smaller frame budget on devices without WebGL.
      if (auto && last && !renderer && time - last < 40) {
        schedule();
        return;
      }
      if (auto && last) phase += Math.min(time - last, 65) * 0.000156;
      last = auto ? time : 0;
      const pose = {
        sakura: document.documentElement.dataset.theme === "sakura",
        pitch: pitch + 0.28 * sin(phase * 2),
        yaw: yaw + 0.44 * sin(phase),
        roll: phase,
      };
      if (renderer) renderer.draw(pose);
      else drawChrome(fallback, points, form.tilt, pose, auto || !!drag);
      if (auto) schedule();
    }
    function schedule() {
      if (!frame && canRun()) frame = requestAnimationFrame(draw);
    }
    let timer;
    function rest() {
      clearTimeout(timer);
      resumeAt = performance.now() + 1700;
      last = 0;
      schedule();
      timer = setTimeout(schedule, 1710);
    }
    playback.current = (value) => {
      stopped = value;
      last = resumeAt = 0;
      schedule();
    };
    function visibility() {
      last = 0;
      schedule();
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visibility();
    });
    intersection.observe(el);
    const resize = new ResizeObserver(schedule);
    resize.observe(el);
    const game = new MutationObserver(visibility);
    game.observe(page, { attributes: true, attributeFilter: ["inert"] });
    game.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", visibility);

    const lost = (event) => {
      event.preventDefault();
      renderer = null;
      el.replaceChildren(fallback);
      schedule();
    };
    const restored = () => {
      renderer = init();
      schedule();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    el.onpointerdown = (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      el.setPointerCapture(event.pointerId);
      drag = { x: event.clientX, y: event.clientY, pitch, yaw };
    };
    el.onpointermove = (event) => {
      if (!drag || !el.hasPointerCapture(event.pointerId)) return;
      const x = (event.clientX - drag.x) * 0.01;
      const y = (event.clientY - drag.y) * 0.01;
      const roll = phase + form.tilt[2];
      yaw = drag.yaw + x * cos(roll) + y * sin(roll);
      pitch = drag.pitch + x * sin(roll) - y * cos(roll);
      schedule();
    };
    el.onlostpointercapture = () => {
      drag = null;
      rest();
    };
    el.onkeydown = (event) => {
      if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Home") pitch = yaw = phase = 0;
      if (event.key === "ArrowRight") yaw += 0.15;
      if (event.key === "ArrowLeft") yaw -= 0.15;
      if (event.key === "ArrowDown") pitch -= 0.15;
      if (event.key === "ArrowUp") pitch += 0.15;
      rest();
    };
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      game.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      renderer?.dispose();
      el.replaceChildren();
      el.onpointerdown = el.onpointermove = el.onlostpointercapture = el.onkeydown = null;
    };
  }, [form]);

  useEffect(() => {
    playback.current(paused);
  }, [paused, form]);

  const action = paused ? "Resume rotation" : "Pause rotation";
  return (
    <figure className="study">
      <div className="plot">
        <i />
        <i />
        <i />
        <i />
        <div
          ref={surface}
          className="sculpture"
          tabIndex="0"
          role="img"
          aria-label={
            form.name +
            " liquid chrome sculpture. Drag or use arrow keys to rotate. Home resets the view."
          }
        />
      </div>
      <figcaption>
        <button
          className="round previous"
          aria-label="Previous sculpture"
          onClick={() => setIndex((index + forms.length - 1) % forms.length)}
        >
          <Icon name="next" size={16} />
        </button>
        <span aria-live="polite">
          Fig. 0{index + 1} / {form.name}
        </span>
        <button
          className="round"
          aria-label="Next sculpture"
          onClick={() => setIndex((index + 1) % forms.length)}
        >
          <Icon name="next" size={16} />
        </button>
        <button
          className="round spin-toggle"
          aria-label={action}
          title={action}
          onClick={() => setPaused(!paused)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M4 2.5 13 8 4 13.5Z" : "M4.5 3h2.25v10H4.5zm4.75 0h2.25v10H9.25z"} />
          </svg>
        </button>
      </figcaption>
    </figure>
  );
}
