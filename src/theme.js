import { createContext, useContext, useState } from "react";
import { flushSync } from "react-dom";

export const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

export function usePortfolioTheme() {
  const root = document.documentElement;
  const [sakura, setSakura] = useState(() => root.dataset.theme === "sakura");

  function switchTheme(event) {
    const next = sakura ? "obsidian" : "sakura";
    function apply() {
      root.dataset.theme = next;
      document.querySelector('meta[name="theme-color"]').content = sakura ? "#080808" : "#f8f5f0";
      try {
        localStorage.setItem("diff-theme", next);
      } catch {
        /* Private browsing */
      }
      setSakura(!sakura);
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--reveal-x", x + "px");
    root.style.setProperty("--reveal-y", y + "px");
    root.style.setProperty("--reveal-radius", Math.ceil(radius) + "px");
    // Document transitions suspend hit testing. Keep the live game and its controls interactive.
    const game = event.currentTarget.closest(".village, .obsidian");
    if (!game && document.startViewTransition) {
      document.startViewTransition(() => flushSync(apply));
      return;
    }
    apply();
    const wave = document.createElement("div");
    wave.className = "season-wave";
    wave.setAttribute("aria-hidden", "true");
    (game ?? document.body).append(wave);
    wave.addEventListener("animationend", () => wave.remove(), { once: true });
    wave.addEventListener("animationcancel", () => wave.remove(), { once: true });
  }
  return {
    sakura,
    switchTheme,
    villageName: sakura ? "Sakura Village" : "Midnight Village",
    worldName: sakura ? "Sakura" : "Obsidian",
  };
}
