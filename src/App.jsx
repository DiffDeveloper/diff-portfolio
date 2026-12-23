import { ThemeContext, usePortfolioTheme } from "./theme";
import "./themes.css";
import { lazy, Suspense, useEffect, useState } from "react";
import { PointerLight } from "./components/Atmosphere";
import Navbar from "./sections/Navbar";
import Hero from "./sections/Hero";
import Projects from "./sections/Projects";
import About from "./sections/About";
import TechOrbit from "./sections/TechOrbit";
import Experiences from "./sections/Experiences";
import Contact from "./sections/Contact";
import CommandPalette from "./components/CommandPalette";
import { ENTER_GAME_EVENT } from "./game/events";

import { useProgress } from "./game/useProgress";

import PageLoader from "./components/PageLoader";
const Village = lazy(() => import("./village/Village"));
const GameMode = lazy(() => import("./game/GameMode"));

export default function App() {
  const theme = usePortfolioTheme();
  const [playing, setPlaying] = useState(null);
  const [intro, setIntro] = useState(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    try {
      return !sessionStorage.getItem("diff-intro");
    } catch {
      return true;
    }
  });
  const progress = useProgress();

  useEffect(() => {
    const play = (event) => setPlaying({ mode: "village", destination: event.detail?.destination });
    window.addEventListener(ENTER_GAME_EVENT, play);
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    return () => window.removeEventListener(ENTER_GAME_EVENT, play);
  }, []);

  function navigate(id) {
    setPlaying(null);
    window.history.replaceState(null, "", "#" + id);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }

  return (
    <ThemeContext.Provider value={theme}>
      {intro && <PageLoader onFinish={setIntro} />}
      {playing ? (
        <Suspense
          key={playing.mode}
          fallback={
            <div className="loading-world" role="status">
              {playing.mode === "village"
                ? "Loading " + theme.villageName + "…"
                : "Opening the gate…"}{" "}
              <button onClick={() => setPlaying(null)}>Cancel</button>
            </div>
          }
        >
          {playing.mode === "village" ? (
            <Village
              progress={progress}
              destination={playing.destination}
              returning={playing.returning}
              onEnter={() => setPlaying({ mode: "obsidian", destination: playing.destination })}
              onExit={() => setPlaying(null)}
              onNavigate={navigate}
            />
          ) : (
            <GameMode
              progress={progress}
              destination={playing.destination}
              onExit={() => setPlaying({ mode: "village", returning: true })}
              onNavigate={navigate}
            />
          )}
        </Suspense>
      ) : (
        !intro && <CommandPalette />
      )}
      {!intro && !playing && <PointerLight />}
      <div inert={intro || Boolean(playing)} id="home">
        <a href="#projects" className="skip-link">
          Skip to projects
        </a>
        <Navbar />
        <main className="wrap">
          <Hero />
          <Projects />
          <About />
          <TechOrbit discovered={progress.discovered} />
          <Experiences />
          <Contact />
        </main>
      </div>
    </ThemeContext.Provider>
  );
}
