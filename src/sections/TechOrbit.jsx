import { Emphasis } from "../components/Highlights";
import "../tree.css";
import { useLayoutEffect, useRef, useState } from "react";
import { talentNodes } from "../constants/talentTree";
import { myProjects } from "../constants";
import { ENTER_GAME_EVENT } from "../game/events";
import Icon from "../components/Icon";
import { ProjectDialog } from "./Projects";

const branches = ["languages", "backend", "frontend", "databases", "tools", "exploring"].map((id) =>
  talentNodes.find((node) => node.id === id),
);
const notes = {
  "Spring Boot":
    "I build and maintain services for core banking workflows. In my multiplayer game, the server validates moves and keeps nine boards in sync.",
  Java: "I work on Java services at Sunline Technology, from investigating defects to supporting production releases.",
  "Three.js":
    "The floating island, camera and reflective sculptures in this portfolio run on Three.js and React Three Fiber.",
  GitHub: "RepoAI uses natural language to automate GitHub workflows.",
  "C++": "Compiled programming, memory management and algorithms.",
  "C#": "Object-oriented programming in the .NET ecosystem.",
  JavaScript:
    "Browser interactions and application logic, including the animation and camera controls in this portfolio.",
  Vue: "Component-based interfaces and reactive state. Nuxt extends Vue with routing and server rendering.",
  PHP: "Server-side web development and dynamic pages.",
  Django: "Python web applications with routing, models and an integrated admin.",
  MySQL: "Relational data modeling and SQL queries.",
  DBeaver: "Exploring schemas and running queries against relational databases.",
  Postman: "Building and testing API requests and inspecting responses.",
  AWS: "Exploring cloud infrastructure and deployment.",
  Kubernetes: "Exploring how to deploy and manage containerized services.",
  Auth0: "Exploring identity, authentication and access control.",
};
function launch(destination) {
  window.dispatchEvent(new CustomEvent(ENTER_GAME_EVENT, { detail: { destination } }));
}
function Badge({ skill }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="skill-disc">
      {skill.logo && !broken ? (
        <img alt="" src={skill.logo} onError={() => setBroken(true)} />
      ) : (
        <b aria-hidden="true">{skill.short}</b>
      )}
    </span>
  );
}
function Detail({ selection, close }) {
  const ref = useRef(null);
  const [project, setProject] = useState(null);
  const { node, skill } = selection;
  const name = skill?.name;
  const matches = myProjects.filter(
    (p) =>
      p.tags.some((tag) => tag.name === name) ||
      (p.id === 2 && name === "GitHub") ||
      (p.id === 7 && name === "Vue"),
  );
  useLayoutEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <>
      <dialog
        className="skill-details"
        ref={ref}
        aria-labelledby="skill-title"
        onCancel={close}
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
      >
        <div>
          <button className="round dismiss" aria-label="Close skill" onClick={close}>
            <Icon name="close" />
          </button>
          <div className="skill-kicker">{node.title}</div>
          <h3 id="skill-title">
            {skill && <Badge skill={skill} />}
            {name || "Talent core"}
          </h3>
          <p>
            <Emphasis>
              {!skill
                ? "Discover all six shrines in the Obsidian World to illuminate the core. Each discovery lights a branch here."
                : notes[name] || matches[0]?.description || node.subtitle}
            </Emphasis>
          </p>
          {(name === "Spring Boot" || name === "Java") && (
            <a className="proof" href="#experiences" onClick={close}>
              Sunline Technology · Java Developer <Icon name="upRight" />
            </a>
          )}
          {matches.length > 0 && <div className="skill-kicker used">Selected projects</div>}
          {matches.map((p) => (
            <button className="proof" key={p.id} onClick={() => setProject(p)}>
              <img src={p.image} alt="" />
              {p.title}
              <Icon name="upRight" />
            </button>
          ))}
          <button
            className="pill primary"
            onClick={() => {
              close();
              launch(node.id);
            }}
          >
            <Icon name="play" /> Explore in 3D
          </button>
        </div>
      </dialog>
      {project && <ProjectDialog project={project} onDismiss={() => setProject(null)} />}
    </>
  );
}
const initial = { zoom: 1, x: 0, y: 0 };
export default function TechOrbit({ discovered }) {
  const [selected, select] = useState(null);
  const [active, setActive] = useState("");
  const [view, setView] = useState(initial);
  const drag = useRef(null);
  const frame = useRef(null);
  const found = branches.filter((n) => discovered.has(n.id)).length;
  const complete = found === branches.length;
  function pan(zoom, x = 0, y = 0) {
    const { clientWidth: w, clientHeight: h } = frame.current;
    const clamp = (n, size) =>
      Math.max((-size * (zoom - 1)) / 2, Math.min((size * (zoom - 1)) / 2, n));
    setView({ zoom, x: clamp(x, w), y: clamp(y, h) });
  }
  function start(e) {
    if (view.zoom === 1 || e.target.closest("button") || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX - view.x, y: e.clientY - view.y };
  }
  function move(e) {
    if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    pan(view.zoom, e.clientX - drag.current.x, e.clientY - drag.current.y);
  }
  function focus(e, id) {
    setActive(id);
    if (view.zoom === 1 || !e.target.matches(":focus-visible")) return;
    const rect = e.target.getBoundingClientRect(),
      box = frame.current.getBoundingClientRect();
    pan(
      view.zoom,
      view.x + box.left + box.width / 2 - rect.left - rect.width / 2,
      view.y + box.top + box.height / 2 - rect.top - rect.height / 2,
    );
  }
  return (
    <section id="tech" className="block-section tree" aria-labelledby="skills">
      <div className="section-head">
        <h2 id="skills">
          Skill tree<span>.</span>
        </h2>
        <button className="text-action" onClick={() => launch()}>
          <Icon name="play" size={21} /> Explore in 3D
        </button>
      </div>
      <div className={"network" + (complete ? " complete" : "")}>
        <div
          className={"atlas" + (view.zoom > 1 ? " enlarged" : "")}
          ref={frame}
          onPointerDown={start}
          onPointerMove={move}
          onLostPointerCapture={() => (drag.current = null)}
        >
          <div
            className="star-map"
            style={{
              transform: "translate(" + view.x + "px," + view.y + "px) scale(" + view.zoom + ")",
            }}
          >
            <svg
              className="connections"
              aria-hidden="true"
              viewBox="0 0 1000 600"
              preserveAspectRatio="none"
            >
              {branches.map(({ id }, i) => {
                const y = 100 + Math.floor(i / 2) * 200;
                const d = "M500 300 C429 300 455 " + y + " 360 " + y;
                return (
                  <g
                    key={id}
                    transform={i % 2 ? "translate(1000 0) scale(-1 1)" : undefined}
                    className={active === id || discovered.has(id) ? "conducting" : ""}
                  >
                    <path d={d} />
                    <path d={d} className="current" style={{ animationDelay: -i * 0.6 + "s" }} />
                    <circle cx="360" cy={y} r="3.5" />
                  </g>
                );
              })}
            </svg>
            <button
              className="nucleus"
              onClick={() => select({ node: talentNodes[0] })}
              aria-label="Talent core"
            >
              <span className="orb">
                <i />
              </span>
              <strong>Talent core</strong>
              <small>{complete ? "Activated" : found + " / 6 shrines"}</small>
            </button>
            {branches.map((node, i) => (
              <div
                className={
                  "limb" +
                  (discovered.has(node.id) ? " visited" : "") +
                  (active && active !== node.id ? " muted" : "")
                }
                key={node.id}
                onPointerEnter={() => setActive(node.id)}
                onPointerLeave={() => setActive("")}
                onFocus={(e) => focus(e, node.id)}
                onBlur={() => setActive("")}
              >
                <button
                  className="branch-name"
                  aria-label={"Visit " + node.title + " in 3D"}
                  onClick={() => launch(node.id)}
                >
                  <span>0{i + 1}</span>
                  {node.title}
                  {discovered.has(node.id) && <span aria-label="Discovered">✓</span>}
                  <Icon name="upRight" size={13} />
                </button>
                <div className="constellation">
                  {node.skills.map((skill) => (
                    <button
                      key={skill.name}
                      onClick={() => select({ node, skill })}
                      aria-haspopup="dialog"
                    >
                      <Badge skill={skill} />
                      <span>{skill.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="atlas-tools">
          <p>
            {view.zoom > 1
              ? "Drag to pan or reset the view."
              : "Select a skill to see how I use it."}
          </p>
          <div>
            <button
              aria-label="Zoom out"
              disabled={view.zoom <= 1}
              onClick={() => pan(view.zoom - 0.25, view.x, view.y)}
            >
              −
            </button>
            <button aria-label="Reset skill tree view" onClick={() => setView(initial)}>
              {Math.round(view.zoom * 100)}%
            </button>
            <button
              aria-label="Zoom in"
              disabled={view.zoom >= 2}
              onClick={() => pan(view.zoom + 0.25, view.x, view.y)}
            >
              +
            </button>
          </div>
        </div>
      </div>
      {selected && <Detail selection={selected} close={() => select(null)} />}
    </section>
  );
}
