import { useTheme } from "../theme";
import ThemeSwitch from "../components/ThemeSwitch";
import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { myProjects } from "../constants";
import { talentNodes } from "../constants/talentTree";
import { Emphasis } from "../components/Highlights";
import Icon from "../components/Icon";
import { lockScroll, unlockScroll } from "../utils/scrollLock";
import { sites, places, gate, bugs, cat, door, loadSave } from "./map";
import { runVillage } from "./play";
import { drawRoom } from "./art";
import { makeMusic } from "./music";
import "./village.css";
import "./spring.css";

const academy = sites.find((p) => p.id === "tech");
const branches = talentNodes.filter((n) => n.id !== "root");
const scenes = {
  map: { id: "map", label: "Village map" },
  guide: { id: "guide", label: "How to play" },
};
const links = {
  about: "About me",
  tech: "Skill tree",
  projects: "All projects",
  experiences: "Experience",
  contact: "Contact Diff",
  education: "Education",
};
function Blossom() {
  return (
    <svg width="30" height="30" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {[0, 90, 180, 270].map((n) => (
        <path
          key={n}
          transform={"rotate(" + n + " 8 8)"}
          fill="#ff9caa"
          d="M5 2h2V1h2v1h2v3h-1v2H6V5H5z"
        />
      ))}
      <path fill="#ffce87" d="M6 6h4v4H6z" />
      <path fill="#ffecbc" d="M7 7h2v2H7z" />
    </svg>
  );
}
function Panel({ room, close, children }) {
  const { sakura } = useTheme();
  const ref = useRef(null),
    picture = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, [room]);
  useLayoutEffect(() => {
    if (picture.current) drawRoom(picture.current, sites.indexOf(room), sakura);
  }, [room, sakura]);
  return (
    <dialog
      ref={ref}
      className="v-dialog"
      aria-label={room.label}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <button className="v-x" aria-label="Close panel" onClick={close}>
          <Icon name="close" />
        </button>
        {room.section && (
          <canvas className="v-interior" ref={picture} width="240" height="76" aria-hidden="true" />
        )}
        <div className="v-page">{children}</div>
      </div>
    </dialog>
  );
}
function Pad({ game }) {
  return (
    <div className="v-pad">
      {Object.entries({ w: "Up", d: "Right", s: "Down", a: "Left" }).map(([key, label]) => (
        <button
          key={key}
          data-dir={key}
          aria-label={"Walk " + label.toLowerCase()}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            game.current.control(key, true);
          }}
          onLostPointerCapture={() => game.current.control(key, false)}
        >
          <Icon name="down" size={20} />
        </button>
      ))}
    </div>
  );
}
function Exhibit({ room, destination, progress }) {
  const items = room === academy ? branches : myProjects;
  const [choice, setChoice] = useState(() =>
    room === academy ? branches.find((n) => n.id === destination) : null,
  );
  if (!["projects", "tech"].includes(room.id)) return null;
  return (
    <>
      <div className="v-choices">
        {items.map((item) => (
          <button
            key={item.id}
            aria-pressed={choice === item}
            onClick={() => {
              setChoice(item);
              if (room === academy) progress.discover(item.id);
            }}
          >
            {item.title}
            {room === academy && progress.discovered.has(item.id) ? " ✓" : ""}
          </button>
        ))}
      </div>
      {choice && (
        <p className="v-preview">
          {room === academy ? (
            choice.skills.map((s) => s.name).join(" · ")
          ) : (
            <Emphasis>{choice.description}</Emphasis>
          )}
        </p>
      )}
    </>
  );
}
export default function Village({ onExit, onNavigate, onEnter, destination, returning, progress }) {
  const { sakura, switchTheme, villageName, worldName } = useTheme();
  const canvas = useRef(null),
    labels = useRef(null),
    game = useRef(null),
    audio = useRef(null),
    container = useRef(null);
  const [save, setSave] = useState(loadSave);
  const [near, setNear] = useState(null);
  const [room, setRoom] = useState(null);
  const [music, setMusic] = useState(false);
  const [reduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [start] = useState(() => (!returning && destination ? academy : returning ? gate : null));
  const live = useRef({ ...save, reduced, day: sakura });
  const unlocked = save.stamps.length === sites.length;
  const [notice, setNotice] = useState("");
  const timer = useRef(null);
  function announce(text) {
    setNotice(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 2450);
  }
  function visit(p) {
    if (p.id.startsWith("bug")) {
      setSave((s) => ({ ...s, caught: [...new Set([...s.caught, p.id])] }));
      announce(
        live.current.caught.length === 2
          ? "All three fireflies! Find Mochi by the fountain."
          : "Firefly caught · " + (live.current.caught.length + 1) + " / 3",
      );
      setNear(null);
      return;
    }
    if (p.section)
      setSave((s) => (s.stamps.includes(p.id) ? s : { ...s, stamps: [...s.stamps, p.id] }));
    setRoom(p);
  }
  const visitRef = useRef(visit);
  useLayoutEffect(() => {
    live.current = { ...save, reduced, day: sakura };
    visitRef.current = visit;
    game.current?.positionLabels();
  });
  useLayoutEffect(() => {
    game.current?.redraw();
  }, [sakura]);
  useEffect(() => {
    try {
      localStorage.setItem("diff-village-v1", JSON.stringify(save));
    } catch {
      /* Keep playing in memory. */
    }
  }, [save]);
  const { discover } = progress;
  useEffect(() => {
    const previous = document.activeElement;
    lockScroll();
    container.current.focus({ preventScroll: true });
    audio.current = makeMusic();
    game.current = runVillage(
      canvas.current,
      labels.current,
      live,
      setNear,
      (p) => visitRef.current(p),
      (action) => audio.current?.play(action),
      start ? door(start) : { x: 360, y: 220 },
    );
    if (start === academy) {
      visitRef.current(academy);
      if (branches.some((n) => n.id === destination)) discover(destination);
    }
    return () => {
      clearTimeout(timer.current);
      game.current.dispose();
      audio.current.dispose();
      unlockScroll();
      previous?.focus?.({ preventScroll: true });
    };
  }, [start, destination, discover]);
  useEffect(() => {
    game.current.pause(!!room);
    if (!room) container.current.focus({ preventScroll: true });
  }, [room]);
  function travel(p) {
    setRoom(null);
    game.current.pause(false);
    game.current.go(p);
  }
  function keys(e) {
    if (room) return;
    if (e.key === "Escape") onExit();
    if (e.key.toLowerCase() === "m") setRoom(scenes.map);
    if (e.key === "?") setRoom(scenes.guide);
  }
  const remaining = sites.filter((p) => !save.stamps.includes(p.id));
  return (
    <div
      className="village"
      ref={container}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={villageName}
      onKeyDown={keys}
    >
      <canvas className="v-world" ref={canvas} aria-hidden="true" />
      <div className="v-labels" ref={labels} aria-hidden="true">
        {[...places, ...bugs].map((p) => {
          const insect = p.id.startsWith("bug");
          const lit = p === gate ? unlocked : save.stamps.includes(p.id);
          return (
            <button
              tabIndex={-1}
              key={p.id}
              data-site={p.id}
              hidden={(insect && save.caught.includes(p.id)) || (p === cat && save.friend)}
              className={(lit ? "lit " : "") + (insect ? "firefly" : p === gate ? "gate" : "")}
              onClick={() => travel(p)}
            >
              {insect ? (
                "✦"
              ) : (
                <>
                  {lit ? "✓ " : p === gate ? "◇ " : ""}
                  {p === gate && lit ? "Gate open" : p.label}
                </>
              )}
            </button>
          );
        })}
      </div>
      <div className="v-hud">
        <button
          className="v-title"
          onClick={() => setRoom(scenes.map)}
          aria-label="Village journal"
        >
          <Blossom />
          <span>
            <b>{villageName}</b>
            <small>
              {save.stamps.length} / 6 seals {unlocked ? " · Gate open" : ""}
            </small>
          </span>
        </button>
        <div className="v-tools">
          <ThemeSwitch compact />
          <button aria-label="Village map" onClick={() => setRoom(scenes.map)}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15" />
            </svg>
            <span>Map</span>
          </button>
          <button
            title="Music and sound"
            aria-label="Music and sound"
            aria-pressed={music}
            onClick={() => setMusic(audio.current.toggle())}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M8 18V6l13-3v13M8 10l13-3" />
              <ellipse cx="5" cy="18" rx="3" ry="2.5" />
              <ellipse cx="18" cy="16" rx="3" ry="2.5" />
              {!music && <path d="M2 2l20 20" strokeWidth="2" />}
            </svg>
          </button>
          <button aria-label="How to play" onClick={() => setRoom(scenes.guide)}>
            ?
          </button>
          <button aria-label="Exit to portfolio" onClick={onExit}>
            <Icon name="close" />
            <span>Exit</span>
          </button>
        </div>
      </div>
      <div className="v-toast" role="status">
        {notice}
      </div>
      <div className="v-bottom">
        <Pad game={game} />
        {near ? (
          <button className="v-use" onClick={() => game.current.use()}>
            <kbd>E</kbd>
            {near === cat
              ? "Talk to Mochi"
              : near.id.startsWith("bug")
                ? "Catch firefly"
                : near.label}
          </button>
        ) : (
          <button
            className="v-quest"
            onClick={() => (unlocked ? travel(gate) : setRoom(scenes.map))}
          >
            {unlocked ? (
              "Return to the moon gate"
            ) : (
              <>
                Visit six buildings to open the moon gate
                <span>Click a door or walk with WASD · E to enter</span>
              </>
            )}
          </button>
        )}
      </div>
      {room && (
        <Panel room={room} close={() => setRoom(null)}>
          <small>
            {room.guide ||
              (room === gate ? "Hidden passage" : room === cat ? "Side quest" : villageName)}
          </small>
          <h2>{room.label}</h2>
          {room.section && (
            <>
              <p>{room.line}</p>
              <Exhibit room={room} destination={destination} progress={progress} />
              <div className="v-seal">
                ✓ Seal collected ·{" "}
                {unlocked ? "The moon gate is open!" : save.stamps.length + " of 6"}
              </div>
              <div className="v-actions">
                <button onClick={() => setRoom(null)}>Back to village</button>
                <button onClick={() => onNavigate(room.section)}>{links[room.id]} ↗</button>
                {unlocked && <button onClick={() => travel(gate)}>Go to gate</button>}
              </div>
            </>
          )}
          {room === gate &&
            (unlocked ? (
              <>
                <p>
                  The six seals shine together.{" "}
                  {sakura
                    ? "Beyond the gate, cherry trees bloom on an island of white marble."
                    : "Beyond the lanterns, a hidden island of black stone and liquid silver awaits."}
                </p>
                <div className="v-actions">
                  <button onClick={onEnter}>Enter {worldName} World · 3D</button>
                </div>
              </>
            ) : (
              <>
                <p>
                  The gate is sealed. Visit {remaining.length} more{" "}
                  {remaining.length === 1 ? "building" : "buildings"} to unlock the hidden world.
                </p>
                <div className="v-choices">
                  {remaining.map((p) => (
                    <button key={p.id} onClick={() => travel(p)}>
                      Walk to {p.label}
                    </button>
                  ))}
                </div>
              </>
            ))}
          {room === cat && (
            <>
              <p>
                {save.caught.length === 3
                  ? "You found every firefly! I’ll follow you around the village."
                  : "My three fireflies got away. Look for the golden lights by the canal, the university path and the post office."}
              </p>
              <div className="v-actions">
                <button
                  onClick={() => {
                    if (save.caught.length === 3) {
                      setSave((s) => ({ ...s, friend: true }));
                      setNear(null);
                    }
                    setRoom(null);
                  }}
                >
                  {save.caught.length === 3
                    ? "Take Mochi along"
                    : "Find fireflies · " + save.caught.length + " / 3"}
                </button>
              </div>
            </>
          )}
          {room === scenes.map && (
            <>
              <p>
                Choose a destination to walk there. Collect all six seals to open the moon gate.
              </p>
              <div className="v-routes">
                {places
                  .filter((p) => p !== cat || !save.friend)
                  .map((p) => (
                    <button key={p.id} onClick={() => travel(p)}>
                      {p.label}
                      <span>
                        {save.stamps.includes(p.id) ? "✓" : p === gate && !unlocked ? "◇" : "→"}
                      </span>
                    </button>
                  ))}
              </div>
              <div className="v-seal">
                {save.stamps.length} / 6 seals · {save.caught.length} / 3 fireflies
                {save.friend ? " · Mochi’s friend" : ""}
              </div>
              <div className="v-actions">
                <button onClick={() => setRoom(null)}>Resume</button>
                <button onClick={() => setRoom(scenes.guide)}>Controls</button>
              </div>
            </>
          )}
          {room === scenes.guide && (
            <>
              <p>
                Tap a building or its name to walk inside. Tap a path to move, or use the direction
                pad on a phone.
              </p>
              <p>
                Use WASD or the arrow keys to walk. Press E to interact, M for the map and Esc to go
                back.
              </p>
              <p>
                Visit six buildings, then return to the red gate. Talk to Mochi by the fountain for
                a side quest. Your discoveries save in this browser.
              </p>
              <div className="v-actions">
                <button onClick={() => setRoom(null)}>Play</button>
                <button onClick={switchTheme}>
                  {sakura ? "Switch to Obsidian" : "Switch to Sakura"}
                </button>
              </div>
            </>
          )}
        </Panel>
      )}
    </div>
  );
}
