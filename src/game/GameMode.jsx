import { useTheme } from "../theme";
import ThemeSwitch from "../components/ThemeSwitch";
import { Emphasis } from "../components/Highlights";
import { Component, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import World from "./World";
import Player from "./Player";
import Icon from "../components/Icon";
import Director from "./Director";
import "./world.css";
import "./spring.css";
import { gameAudio } from "./audio";
import {
  COLLECTIBLES,
  PATHS,
  SPAWN,
  TOUR,
  STOP_SECONDS,
  LOCATIONS_RESOLVED,
  SKILL_LOCATION_IDS,
  getGroundHeight,
} from "./worldConfig";
import { lockScroll, unlockScroll } from "../utils/scrollLock";

const FirstFrameNotifier = ({ onFirstFrame }) => {
  const done = useRef(false);
  useFrame(() => {
    if (!done.current) {
      done.current = true;
      onFirstFrame();
    }
  });
  return null;
};

class WorldErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error("Diff World crashed:", error?.message, error?.stack);
    console.error("Diff World component stack:", info?.componentStack);
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const Joystick = ({ joystickRef }) => {
  const baseRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const move = (event) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const radius = rect.width / 2;
    let dx = event.clientX - (rect.left + radius);
    let dy = event.clientY - (rect.top + radius);
    const len = Math.hypot(dx, dy);
    if (len > radius) {
      dx = (dx / len) * radius;
      dy = (dy / len) * radius;
    }
    setKnob({ x: dx, y: dy });
    joystickRef.current = { x: dx / radius, z: dy / radius };
  };
  const reset = () => {
    setKnob({ x: 0, y: 0 });
    joystickRef.current = { x: 0, z: 0 };
  };
  return (
    <div
      ref={baseRef}
      className="pointer-events-auto relative h-28 w-28 touch-none rounded-full border border-white/25 bg-white/10 backdrop-blur-sm"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      onPointerUp={reset}
      onPointerCancel={reset}
    >
      <div
        className="absolute left-1/2 top-1/2 h-12 w-12 rounded-full border border-white/40 bg-white/20"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
};

function MapDial({ player, discovered, go }) {
  const dot = useRef(null);
  useEffect(() => {
    let raf;
    const loop = () => {
      const { x, z, rot } = player.current;
      dot.current.style.transform =
        "translate(" + x * 1.93 + "px," + z * 1.93 + "px) rotate(" + (Math.PI - rot) + "rad)";
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [player]);
  return (
    <div className="dial" aria-label="Island map">
      <svg viewBox="-27 -27 54 54" aria-hidden="true">
        {PATHS.map((path, i) => (
          <polyline
            key={i}
            points={path.join(" ")}
            fill="none"
            stroke="#ffffff55"
            strokeWidth={0.35}
          />
        ))}
      </svg>
      {LOCATIONS_RESOLVED.map(({ id, position: [x, z], subtitle }) => (
        <button
          key={id}
          title={subtitle}
          aria-label={"Teleport to " + subtitle}
          className={discovered.has(id) ? "lit" : ""}
          onClick={() => go(id)}
          style={{ left: "calc(50% + " + x * 1.93 + "px)", top: "calc(50% + " + z * 1.93 + "px)" }}
        />
      ))}
      <span ref={dot}>▲</span>
    </div>
  );
}
function IslandMap({ go, discovered }) {
  return (
    <div className="destinations">
      {LOCATIONS_RESOLVED.map((loc) => (
        <button key={loc.id} onClick={() => go(loc.id)}>
          <span>{loc.id === "root" ? "Talent core" : loc.subtitle}</span>
          <span>{discovered.has(loc.id) ? "✓" : "↗"}</span>
        </button>
      ))}
    </div>
  );
}
const place = (id) => LOCATIONS_RESOLVED.find((loc) => loc.id === id);
const total = TOUR.length * STOP_SECONDS;
const isTour = (mode) => mode === "tour" || mode === "end";
function useTour(mode, setMode) {
  const time = useRef(0);
  const bar = useRef(null);
  const [stop, setStop] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (mode !== "tour" || hold) return;
    let raf, previous;
    function step(now) {
      if (!document.hidden && previous) time.current += (now - previous) / 1000;
      previous = document.hidden ? null : now;
      if (bar.current)
        bar.current.style.transform = "scaleX(" + Math.min(1, time.current / total) + ")";
      const index = Math.min(TOUR.length - 1, Math.floor(time.current / STOP_SECONDS));
      if (stop !== index) setStop(index);
      if (time.current >= total) {
        time.current = total - 0.001;
        setMode("end");
        return;
      }
      raf = requestAnimationFrame(step);
    }
    function visibility() {
      previous = null;
    }
    document.addEventListener("visibilitychange", visibility);
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [hold, mode, stop, setMode]);
  function seek(index) {
    if (index === TOUR.length) {
      time.current = total - 0.001;
      setMode("end");
      return;
    }
    time.current = index * STOP_SECONDS;
    if (bar.current) bar.current.style.transform = "scaleX(" + time.current / total + ")";
    setStop(index);
    setMode("tour");
  }
  return { stop, hold, setHold, seek, time, bar };
}

function GameMode({ onExit, onNavigate, destination, progress }) {
  const { sakura, worldName } = useTheme();
  const joystickRef = useRef({ x: 0, z: 0 });
  const player = useRef({ x: SPAWN[0], z: SPAWN[1], rot: Math.PI });
  const focus = useRef(null);
  const collectedRef = useRef(progress.collected);
  const timer = useRef();
  const jumpTimer = useRef();
  const container = useRef();
  const [mode, setMode] = useState(place(destination) ? "explore" : "welcome");
  const [arrival, setArrival] = useState({ loc: place(destination), order: 0 });
  const [status, setStatus] = useState("booting");
  const [attempt, setAttempt] = useState(0);
  const [near, setNear] = useState(null);
  const resetLocation = useRef(null);
  const [panel, setPanel] = useState(null);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [camera, setCamera] = useState("follow");
  const [muted, setMuted] = useState(true);
  const [fading, setFading] = useState(false);
  const [simple, setSimple] = useState(
    () => window.matchMedia("(pointer:coarse), (max-width: 740px)").matches,
  );
  const [touch, setTouch] = useState(
    () =>
      window.matchMedia("(pointer:coarse), (max-width: 740px)").matches ||
      navigator.maxTouchPoints > 0,
  );
  useEffect(() => {
    const query = window.matchMedia("(pointer:coarse), (max-width: 740px)");
    const change = () => setTouch(query.matches || navigator.maxTouchPoints > 0);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion:reduce)").matches);
  const { discovered, collected, discover, collect, reset } = progress;
  const count = SKILL_LOCATION_IDS.filter((id) => discovered.has(id)).length;
  const active = count === SKILL_LOCATION_IDS.length;
  const { stop, hold, setHold, seek, time, bar } = useTour(mode, setMode);
  const chapter = TOUR[stop];
  const ready = status === "ready",
    failed = status === "failed";
  const interactive = ready && mode === "explore" && !panel && !menu && !fading;
  const location = place(near);
  useEffect(() => {
    collectedRef.current = collected;
  }, [collected]);
  useEffect(() => {
    const previous = document.activeElement;
    lockScroll();
    return () => {
      unlockScroll();
      gameAudio.setMuted(true);
      clearTimeout(timer.current);
      clearTimeout(jumpTimer.current);
      previous?.focus?.({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (!interactive) joystickRef.current = { x: 0, z: 0 };
    container.current?.focus({ preventScroll: true });
  }, [mode, menu, panel, interactive, status]);
  const notify = useCallback((message) => {
    setToast(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2300);
  }, []);
  useEffect(() => {
    if (resetLocation.current === near) return;
    resetLocation.current = null;
    if (!near || mode !== "explore" || menu || !ready) return;
    if (discover(near)) {
      gameAudio.discover();
      notify(
        SKILL_LOCATION_IDS.includes(near) && count === 5
          ? "All six shrines discovered · Talent core online"
          : "Discovered · " + place(near).title,
      );
    }
  }, [near, mode, discover, notify, count, menu, ready]);

  function inspect(loc) {
    if (!loc) {
      focus.current = null;
      setPanel(null);
      return;
    }
    const [x, z] = loc.position;
    focus.current = { x, y: getGroundHeight(x, z), z };
    setPanel(loc);
    gameAudio.interact();
  }
  function enter(id) {
    const target = place(id);
    if (failed) {
      if (target) {
        discover(id);
        inspect(target);
      }
      return;
    }
    if (fading) return;
    const land = () => {
      inspect(null);
      setNear(null);
      setMenu(false);
      setToast("");
      setArrival((old) => ({ loc: target, order: old.order + 1 }));
      setCamera("follow");
      setMode("explore");
    };
    if (!target || still) {
      land();
      return;
    }
    setFading(true);
    jumpTimer.current = setTimeout(() => {
      land();
      jumpTimer.current = setTimeout(() => setFading(false), 480);
    }, 430);
  }
  function tour() {
    setMenu(false);
    inspect(null);
    setNear(null);
    setHold(false);
    seek(0);
  }
  function toggleCamera() {
    setCamera((c) => (c === "follow" ? "tactical" : "follow"));
  }
  function back() {
    if (panel) inspect(null);
    else if (menu) setMenu(false);
    else if (mode === "explore" && ready) setMenu(true);
    else if (isTour(mode)) setMode("welcome");
    else onExit();
  }
  function keys(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || fading) return;
    const key = e.key.toLowerCase();
    if (key === "escape") {
      e.preventDefault();
      back();
      return;
    }
    if (key === "tab") {
      const controls = [
        ...container.current.querySelectorAll("button:not(:disabled),a[href]"),
      ].filter((el) => el.getClientRects().length);
      const first = controls[0],
        last = controls.at(-1);
      if (e.shiftKey && (e.target === first || e.target === container.current)) {
        e.preventDefault();
        last?.focus();
      }
      if (!e.shiftKey && e.target === last) {
        e.preventDefault();
        first?.focus();
      }
      return;
    }
    if (key === "enter" && e.target.closest("button")) return;
    if (panel && (key === "e" || key === "enter")) inspect(null);
    if (!interactive) return;
    if (key === "p" || key === "m") setMenu(true);
    if (key === "c") toggleCamera();
    if (key === "e" || key === "enter") inspect(location);
  }
  function pickup(id) {
    if (collect(id)) {
      gameAudio.collect();
      notify("Memory fragment " + (collected.size + 1) + " / " + COLLECTIBLES.length);
    }
  }
  function retry() {
    setMode("welcome");
    setSimple(true);
    setStatus("booting");
    setAttempt((n) => n + 1);
  }
  const fail = useCallback(() => {
    setMenu(false);
    setPanel(null);
    setMode("welcome");
    setNear(null);
    setStatus("failed");
  }, []);
  // Renderer creation may fail before React Three Fiber mounts its error boundary.
  useEffect(() => {
    if (status !== "booting") return;
    const timeout = setTimeout(fail, 16000);
    return () => clearTimeout(timeout);
  }, [status, attempt, fail]);
  const show = useCallback(() => setStatus((s) => (s === "booting" ? "ready" : s)), []);
  return (
    <div
      className="obsidian"
      role="dialog"
      aria-modal="true"
      aria-label={worldName + " World"}
      tabIndex={-1}
      ref={container}
      onKeyDown={keys}
    >
      {!failed && (
        <WorldErrorBoundary key={attempt} onError={fail}>
          <Canvas
            dpr={simple ? 1 : [1, 1.4]}
            camera={{ position: [6, 9, 10], fov: 55, far: 160 }}
            gl={{ antialias: true }}
            onCreated={({ gl }) =>
              gl.domElement.addEventListener("webglcontextlost", fail, { once: true })
            }
          >
            <FirstFrameNotifier onFirstFrame={show} />
            <World
              sakura={sakura}
              simple={simple}
              still={still}
              player={player}
              labels={mode === "explore" && !panel}
              power={count / 6}
              nearId={near}
              discovered={discovered}
              collected={collected}
            />
            {mode === "explore" ? (
              <Player
                key={arrival.order}
                destination={arrival.loc}
                paused={menu}
                still={still}
                joystickRef={joystickRef}
                cameraMode={camera}
                isInteracting={!!panel || fading}
                interactionPointRef={focus}
                collectedRef={collectedRef}
                playerStateRef={player}
                onNear={setNear}
                onCollect={pickup}
              />
            ) : (
              <Director mode={mode} time={time} still={still} />
            )}
          </Canvas>
        </WorldErrorBoundary>
      )}
      <div className="cinema-shade" />
      {status === "booting" && (
        <div className="world-load">
          <i />
          Entering {worldName} World
        </div>
      )}
      {!menu && !panel && (
        <header className="world-head">
          <div>
            <div className="world-brand">
              <img src="/diff.svg" alt="" /> Diff <span>/</span>{" "}
              <small>{isTour(mode) ? "Guided tour" : worldName}</small>
            </div>
            {ready && mode === "explore" && (
              <p className="objective">
                {active ? "Core online" : count + " / 6 shrines"} · {collected.size} /{" "}
                {COLLECTIBLES.length} fragments
              </p>
            )}
          </div>
          <div className="world-actions">
            <ThemeSwitch compact />
            {interactive && (
              <button onClick={() => setMenu(true)}>
                <Icon name="menu" /> Menu
              </button>
            )}
            <button onClick={onExit} aria-label="Back to village">
              <Icon name="close" />
              <span>Village</span>
            </button>
          </div>
        </header>
      )}
      {ready && mode === "welcome" && (
        <section className="world-intro">
          <div className="world-kicker">
            Interactive portfolio &nbsp; / &nbsp; Min Khant Than Swe
          </div>
          <h1>
            {worldName}
            <br />
            World<span>.</span>
          </h1>
          <p>Find six skill shrines, collect memory fragments and bring the Talent Core to life.</p>
          <div className="world-actions">
            <button className="bright" onClick={() => enter()}>
              <Icon name="play" size={21} /> Explore freely
            </button>
            <button onClick={tour}>▶ &nbsp; Guided tour · 45s</button>
          </div>
        </section>
      )}
      {ready && isTour(mode) && (
        <section className="world-intro touring">
          <div key={stop} className="chapter">
            <div className="world-kicker">
              0{stop + 1} &nbsp; / &nbsp; 05 &nbsp; · &nbsp; {place(chapter.id).subtitle}
            </div>
            <h2>{chapter.title}</h2>
            <p>
              <Emphasis>{chapter.text}</Emphasis>
            </p>
            <button className="chapter-link" onClick={() => onNavigate(chapter.section)}>
              {chapter.link}
              <Icon name="upRight" />
            </button>
          </div>
          <div className="film-bar">
            <i ref={bar} style={mode === "end" ? { transform: "scaleX(1)" } : undefined} />
          </div>
          <div className="world-actions">
            {mode === "end" ? (
              <button onClick={tour}>Replay tour</button>
            ) : (
              <>
                <button aria-label="Previous stop" disabled={!stop} onClick={() => seek(stop - 1)}>
                  ←
                </button>
                <button onClick={() => setHold(!hold)}>{hold ? "Resume" : "Pause"}</button>
                <button aria-label="Next stop" onClick={() => seek(stop + 1)}>
                  →
                </button>
              </>
            )}
            <button className="bright" onClick={() => enter(chapter.id)}>
              Explore here
            </button>
          </div>
        </section>
      )}
      {interactive && (
        <>
          <MapDial player={player} discovered={discovered} go={enter} />
          {toast && (
            <div role="status" className="notice">
              {toast}
            </div>
          )}
          {location && (
            <button className="inspect" onClick={() => inspect(location)}>
              {!touch && <kbd>E</kbd>}
              {location.title}
              <Icon name="upRight" />
            </button>
          )}
          {!touch ? (
            <div className="hints">
              <kbd>WASD</kbd> Move <kbd>Drag</kbd> Orbit <kbd>Space</kbd> Jump <kbd>Esc</kbd> Menu
            </div>
          ) : (
            <div className="touch-controls">
              <Joystick joystickRef={joystickRef} />
              <div className="touch-buttons">
                <button
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    player.current.jump?.(true);
                  }}
                  onLostPointerCapture={() => player.current.jump?.(false)}
                >
                  Jump
                </button>
                <button onClick={toggleCamera}>Camera</button>
              </div>
            </div>
          )}
        </>
      )}
      {failed && !panel && (
        <div className="world-center">
          <section className="world-card">
            <div className="world-kicker">{worldName} World</div>
            <h2>Island directory</h2>
            <p>
              The 3D scene needs WebGL 2. Browse the exhibits here, or retry with lighter graphics.
            </p>
            <IslandMap go={enter} discovered={discovered} />
            <div className="world-actions">
              <button onClick={retry}>Retry 3D</button>
              <button onClick={onExit}>Village</button>
            </div>
          </section>
        </div>
      )}
      {panel && (
        <div className="world-center exhibit">
          <section className="world-card">
            <button
              className="world-close"
              aria-label="Close exhibit"
              onClick={() => inspect(null)}
            >
              <Icon name="close" />
            </button>
            <div className="world-kicker">{panel.subtitle}</div>
            <h2>{panel.title}</h2>
            {panel.body && (
              <p>
                <Emphasis>
                  {panel.id === "root" && active
                    ? "All six skill shrines are connected. The Talent Core is online."
                    : panel.body}
                </Emphasis>
              </p>
            )}
            {panel.skills?.length > 0 && (
              <div className="exhibit-skills">
                {panel.skills.map((skill) => (
                  <span key={skill.name}>{skill.name}</span>
                ))}
              </div>
            )}
            <div className="world-actions">
              <button className="bright" onClick={() => onNavigate(panel.section || "tech")}>
                {panel.section ? "View " + panel.subtitle : "View skill tree"}
                <Icon name="upRight" />
              </button>
              <button onClick={() => inspect(null)}>Back</button>
            </div>
          </section>
        </div>
      )}
      {ready && menu && (
        <div className="world-center">
          <section className="world-card">
            <button
              className="world-close"
              aria-label="Resume exploration"
              onClick={() => setMenu(false)}
            >
              <Icon name="close" />
            </button>
            <div className="world-kicker">Island map &nbsp; / &nbsp; {count} of 6 shrines</div>
            <h2>Teleport</h2>
            <IslandMap go={enter} discovered={discovered} />
            <div className="world-actions">
              <button className="bright" onClick={() => setMenu(false)}>
                Resume
              </button>
              <button onClick={tour}>Guided tour</button>
              <button onClick={onExit}>Village</button>
            </div>
            <div className="world-settings">
              <button onClick={toggleCamera}>Camera · {camera}</button>
              <button
                onClick={() => {
                  player.current.requestRecenter?.();
                  setMenu(false);
                }}
              >
                Recenter
              </button>
              <button
                onClick={() => {
                  gameAudio.resume();
                  gameAudio.setMuted(!muted);
                  setMuted(!muted);
                }}
              >
                Sound · {muted ? "off" : "on"}
              </button>
              <button onClick={() => setSimple(!simple)}>
                Graphics · {simple ? "light" : "full"}
              </button>
              <button
                onClick={() => {
                  if (window.confirm("Clear your shrine and fragment progress on this device?")) {
                    resetLocation.current = near;
                    reset();
                  }
                }}
              >
                Reset progress
              </button>
            </div>
            <p>
              {touch
                ? "Use the joystick to move, drag to orbit and tap a landmark prompt to inspect it."
                : "WASD or arrows to move · Shift to sprint · Space to jump · Drag to orbit · E to inspect · C to change camera"}
            </p>
          </section>
        </div>
      )}
      {fading && (
        <div className="warp" aria-hidden="true">
          {Array.from({ length: 38 }, (_, i) => (
            <i key={i} style={{ "--angle": i * 137 + "deg", "--delay": (i % 8) * 0.028 + "s" }} />
          ))}
        </div>
      )}
    </div>
  );
}
export default GameMode;
