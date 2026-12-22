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

const GameMode = lazy(() => import("./game/GameMode"));

export default function App() {
  const [playing, setPlaying] = useState(null);
  const progress = useProgress();

  useEffect(() => {
    const play = (event) => setPlaying({ destination: event.detail?.destination });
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
    <>
      {playing ? (
        <Suspense
          fallback={
            <div className="loading-world" role="status">
              Loading Obsidian World… <button onClick={() => setPlaying(null)}>Cancel</button>
            </div>
          }
        >
          <GameMode
            progress={progress}
            destination={playing.destination}
            onExit={() => setPlaying(null)}
            onNavigate={navigate}
          />
        </Suspense>
      ) : (
        <CommandPalette />
      )}
      {!playing && <PointerLight />}
      <div inert={Boolean(playing)} id="home">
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
    </>
  );
}
