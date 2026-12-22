import { Emphasis, Highlights } from "../components/Highlights";
import { useLayoutEffect, useRef, useState } from "react";
import { myProjects } from "../constants";
import Icon from "../components/Icon";

const featured = myProjects.filter((p) => p.featured);
const archive = [...featured, ...myProjects.filter((p) => !p.featured)];

export function ProjectDialog({ project, onDismiss }) {
  const ref = useRef(null);
  const { title, category, description: summary } = project;
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="project-title"
      onCancel={onDismiss}
      onClick={(event) => {
        if (event.target === ref.current) onDismiss();
      }}
    >
      <article>
        <button autoFocus aria-label="Close project" className="round dismiss" onClick={onDismiss}>
          <Icon name="close" />
        </button>
        <img src={project.image} alt={title + " interface"} />
        <div className="detail-content">
          <div className="eyebrow">{category}</div>
          <h2 id="project-title">{title}</h2>
          <p>
            <Emphasis>{summary}</Emphasis>
          </p>
          <h3 className="eyebrow built-label">What I built</h3>
          <Highlights items={project.subDescription} />
          <p className="stack">{project.tags.map((t) => t.name).join("  /  ")}</p>
          <div className="actions">
            {project.liveUrl && (
              <a className="pill primary" href={project.liveUrl} target="_blank" rel="noreferrer">
                Live demo <Icon name="upRight" />
              </a>
            )}
            {project.href && (
              <a className="pill" href={project.href} target="_blank" rel="noreferrer">
                Source code <Icon name="github" />
              </a>
            )}
          </div>
        </div>
      </article>
    </dialog>
  );
}

// Stack the labels to keep the button under the pointer throughout the change.
function ProjectLabel({ all, selectedLabel, allLabel }) {
  return (
    <span className="switch-label">
      <span aria-hidden={all}>{selectedLabel}</span>
      <span aria-hidden={!all}>{allLabel}</span>
    </span>
  );
}

export default function Projects() {
  const [all, setAll] = useState(false);
  const [selected, setSelected] = useState(null);
  const panel = useRef(null);
  const fromHeight = useRef(null);

  function switchProjects() {
    // Capture the visible height, even when reversing an unfinished transition.
    fromHeight.current = panel.current.getBoundingClientRect().height;
    setAll((value) => !value);
  }

  useLayoutEffect(() => {
    const start = fromHeight.current;
    fromHeight.current = null;
    if (start === null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = panel.current;
    const end = node.getBoundingClientRect().height;
    const animation = node.animate(
      [
        { height: start + "px", overflow: "clip" },
        { height: end + "px", overflow: "clip" },
      ],
      { duration: 570, easing: "cubic-bezier(.22, .78, .24, 1)" },
    );
    return () => animation.cancel();
  }, [all]);

  return (
    <section id="projects" className="block-section">
      <div className="section-head">
        <h2>
          <ProjectLabel
            all={all}
            selectedLabel={
              <>
                Selected work<span>.</span>
              </>
            }
            allLabel={
              <>
                All projects<span>.</span>
              </>
            }
          />
        </h2>
        <button
          className="text-action switch-projects"
          aria-expanded={all}
          aria-controls="archive highlights"
          onClick={switchProjects}
        >
          <ProjectLabel
            all={all}
            selectedLabel={"All projects (" + myProjects.length + ")"}
            allLabel="Selected work"
          />
          <Icon name="plus" />
        </button>
      </div>
      <div ref={panel} className="project-views">
        <div id="highlights" className="featured project-view" inert={all} aria-hidden={all}>
          {featured.map((p) => {
            const { title, category, description: summary } = p;
            return (
              <button
                className="project"
                key={p.id}
                onClick={() => setSelected(p)}
                aria-haspopup="dialog"
                aria-label={"View " + title}
              >
                <span className={"poster project-" + p.id}>
                  <img src={p.image} alt={title + " preview"} loading="lazy" />
                </span>
                <span className="project-label">
                  <span>{title}</span>
                  <Icon name="upRight" size={23} />
                </span>
                <span className="project-summary">
                  <Emphasis>{summary}</Emphasis>
                </span>
                <span className="stack">
                  {category} &nbsp; / &nbsp;{" "}
                  {p.tags
                    .slice(0, 3)
                    .map((t) => t.name)
                    .join(" · ")}
                </span>
              </button>
            );
          })}
        </div>
        <div id="archive" className="project-view" inert={!all} aria-hidden={!all}>
          {archive.map((p, i) => (
            <button
              key={p.id}
              aria-label={"View " + p.title}
              style={{ "--row": i }}
              onClick={() => setSelected(p)}
              aria-haspopup="dialog"
            >
              <img loading="lazy" src={p.image} alt="" />
              <span className="archive-info">
                {p.title}
                <span className="archive-summary">
                  <Emphasis>{p.description}</Emphasis>
                </span>
              </span>
              <small>{p.category}</small>
              <Icon name="upRight" size={22} />
            </button>
          ))}
        </div>
      </div>
      {selected && <ProjectDialog project={selected} onDismiss={() => setSelected(null)} />}
    </section>
  );
}
