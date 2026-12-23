import { useTheme } from "../theme";
import ThemeSwitch from "../components/ThemeSwitch";
import { useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import { ENTER_GAME_EVENT } from "../game/events";

const links = [
  ["projects", "Work"],
  ["about", "About"],
  ["tech", "Skills"],
  ["experiences", "Experience"],
];

export default function Navbar() {
  const { villageName } = useTheme();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const menu = useRef(null);
  useEffect(() => {
    const sections = [...links, ["contact"]].map(([id]) => document.getElementById(id));
    function update() {
      const current = sections.filter((el) => el.getBoundingClientRect().top <= 150).pop();
      setActive(current?.id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    document.querySelector("#navigation a")?.focus({ preventScroll: true });
    function close(event) {
      if (event.key === "Escape") {
        setOpen(false);
        menu.current.focus();
      } else if (!event.target.closest?.("header")) setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <header className="topbar">
      <div className="wrap bar-inner">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <img src="/diff.svg" alt="" width="36" height="31" />
          Diff
        </a>
        <nav id="navigation" aria-label="Main" className={open ? "expanded" : ""}>
          {links.map(([id, name]) => (
            <a
              key={id}
              aria-current={active === id ? "location" : undefined}
              href={"#" + id}
              onClick={() => setOpen(false)}
            >
              {name}
            </a>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeSwitch />
          <button
            className="play-mode"
            title={"Explore " + villageName}
            aria-label={"Play " + villageName}
            onClick={() => {
              setOpen(false);
              window.dispatchEvent(new Event(ENTER_GAME_EVENT));
            }}
          >
            <Icon name="play" size={21} />
            <span>Play village</span>
          </button>
          <a className="pill" href="#contact" onClick={() => setOpen(false)}>
            Let’s talk <Icon name="upRight" size={16} />
          </a>
          <button
            className="menu-toggle"
            ref={menu}
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="navigation"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} size={23} />
          </button>
        </div>
      </div>
    </header>
  );
}
