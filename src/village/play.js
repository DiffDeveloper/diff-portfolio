import { createArt } from "./art.js";
import { places, gate, bugs, cat, door, passable, route, STEP } from "./map.js";

const directions = { w: [0, -1, "up"], a: [-1, 0, "left"], d: [1, 0, "right"], s: [0, 1, "down"] };
const aliases = { arrowup: "w", arrowleft: "a", arrowright: "d", arrowdown: "s" };
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round = Math.round;

export function runVillage(canvas, labels, state, report, interact, sound, spawn) {
  const context = canvas.getContext("2d", { alpha: false });
  const actor = { ...spawn, dir: "down", step: 0 };
  const view = { x: 0, y: 0 };
  const held = new Set();
  let queue = [],
    goal = null,
    nearby = null,
    frame,
    last = 0,
    age = 0,
    travel = 0,
    paused = false;
  let daylight = state.current.day;
  let render = createArt(daylight);
  let start = null,
    camera = "";
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const scale = Math.max(w / 808, h / 506, Math.min(w / 720, h / 432), 1.38);
    if (!w || !h) return;
    canvas.width = round(w / scale);
    canvas.height = round(h / scale);
    context.imageSmoothingEnabled = false;
    if (paused) draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function draw() {
    const w = canvas.width,
      h = canvas.height;
    view.x = round(clamp(actor.x - w / 2, -44, 764 - w));
    view.y = round(
      clamp(actor.y - h * 0.54, Math.min(0, (432 - h) / 2), Math.max((432 - h) / 2, 432 - h)),
    );
    // Keep the entire skyline visible when the screen is wide enough.
    if (h >= 384) view.y = round((432 - h) / 2);
    context.setTransform(1, 0, 0, 1, -view.x, -view.y);
    const save = state.current;
    if (daylight !== save.day) {
      daylight = save.day;
      render = createArt(daylight);
    }
    render(context, actor, save.reduced ? 0 : age, save);
    if (goal && !goal.id) {
      context.strokeStyle = "#ffe8af";
      context.strokeRect(goal.x - 3.5, goal.y - 3.5, 7, 7);
    }
    const transform = "translate(" + (-100 * view.x) / w + "%," + (-100 * view.y) / h + "%)";
    if (camera !== transform) {
      camera = transform;
      labels.style.transform = transform;
    }
  }
  function stop() {
    held.clear();
    goal = null;
    queue = [];
    actor.step = 0;
  }
  function findNearby() {
    const save = state.current;
    const next =
      [...places, ...bugs].find(
        (p) =>
          !(p === cat && save.friend) &&
          !save.caught.includes(p.id) &&
          distance(door(p), actor) < 17,
      ) || null;
    if (next !== nearby) {
      nearby = next;
      report(next);
    }
  }
  function activate(p) {
    if (!p || paused) return;
    stop();
    actor.dir = "up";
    sound("open");
    interact(p);
  }
  function go(p) {
    if (paused || !p) return;
    let target = p.id ? door(p) : p;
    const path = route(actor, target);
    if (!path) return;
    stop();
    if (state.current.reduced) {
      Object.assign(actor, path[0]);
      if (p.id) activate(p);
      findNearby();
      draw();
      return;
    }
    last = performance.now();
    goal = p;
    queue = path;
  }
  function control(key, down) {
    if (!down) {
      held.delete(key);
      return;
    }
    if (paused) return;
    if (directions[key]) {
      if (!held.has(key)) {
        held.add(key);
        goal = null;
        queue = [];
        // Queue a step even if the key is released before the next frame.
        step(directions[key]);
      }
    } else if (key === "e") activate(nearby);
  }
  function step([dx, dy, direction]) {
    actor.dir = direction;
    const x = round(actor.x / STEP) * STEP + dx * STEP,
      y = round(actor.y / STEP) * STEP + dy * STEP;
    if (!passable(x, y)) return false;
    queue.push({ x, y });
    return true;
  }
  function move(dt) {
    let speed = dt * (goal ? 155 : 100);
    let moving = false;
    const input = directions[Array.from(held).at(-1)];
    let footstep = false;
    while (speed > 0) {
      if (!queue.length) {
        if (goal) {
          const dest = goal;
          goal = null;
          if (dest.id) activate(dest);
          break;
        }
        if (!input) break;
        if (!step(input)) break;
      }
      const next = queue.at(-1),
        d = distance(actor, next);
      if (d < 0.001) {
        queue.pop();
        continue;
      }
      const dx = next.x - actor.x,
        dy = next.y - actor.y;
      actor.dir =
        Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
      const amount = Math.min(d, speed);
      actor.x += (dx * amount) / d;
      actor.y += (dy * amount) / d;
      if (amount === d) queue.pop();
      speed -= amount;
      travel += amount;
      moving = true;
      if (travel > 17) {
        footstep = true;
        travel -= 17;
      }
    }
    if (footstep) sound("step");
    actor.step = moving ? (travel > 8 ? 1 : -1) : 0;
    findNearby();
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 30 - 1) return;
    const dt = Math.min(goal ? 1 : 0.07, (now - last) * 0.001);
    last = now;
    age += dt;
    move(dt);
    draw();
  }
  function resume() {
    cancelAnimationFrame(frame);
    if (paused || document.hidden) {
      if (paused || !goal) stop();
      return;
    }
    last = performance.now();
    draw();
    frame = requestAnimationFrame(tick);
  }
  function key(e) {
    if (e.metaKey || e.altKey || e.ctrlKey || paused) return;
    const raw = e.key.toLowerCase(),
      k = aliases[raw] || raw;
    if (
      directions[k] ||
      k === "e" ||
      ((k === "enter" || k === " ") && !e.target.closest("button"))
    ) {
      e.preventDefault();
      if (!e.repeat) control(directions[k] ? k : "e", e.type === "keydown");
    }
  }
  function point(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: view.x + ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: view.y + ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  }
  function pointerDown(e) {
    start = point(e);
  }
  function pointerUp(e) {
    const p = point(e);
    if (!start || distance(p, start) > 12) return;
    start = null;
    const site = places.find(
      (s) => s !== cat && Math.abs(p.x - s.x) < 46 && p.y >= s.y - 76 && p.y <= s.y + 5,
    );
    const item = bugs.find((b) => !state.current.caught.includes(b.id) && distance(b, p) < 17);
    go(site || item || (!state.current.friend && distance(cat, p) < 18 ? cat : p));
  }
  function blur() {
    if (!goal) stop();
  }
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", blur);
  document.addEventListener("visibilitychange", resume);
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointerup", pointerUp);
  // Labels inherit the camera translation, not the canvas pixel scale.
  function positionLabels() {
    for (const el of labels.children) {
      const p = [...places, ...bugs].find((s) => s.id === el.dataset.site);
      if (!p) continue;
      const lift =
        p === gate ? 81 : p === cat ? 18 : p.id.startsWith("bug") ? 16 : p.y > 300 ? 85 : 86;
      el.style.left = (100 * p.x) / canvas.width + "%";
      el.style.top = (100 * (p.y - lift)) / canvas.height + "%";
    }
  }
  const sizeObserver = new ResizeObserver(positionLabels);
  sizeObserver.observe(canvas);
  positionLabels();
  resume();
  return {
    go,
    control,
    stop,
    positionLabels,
    redraw: draw,
    use: () => activate(nearby),
    pause(value) {
      paused = value;
      resume();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizeObserver.disconnect();
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", resume);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointerup", pointerUp);
    },
  };
}
