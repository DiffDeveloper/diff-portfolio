import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "diff-world-progress-v1";

const readInitial = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { discovered: [], collected: [] };
    const parsed = JSON.parse(raw);
    return {
      discovered: Array.isArray(parsed.discovered) ? parsed.discovered : [],
      collected: Array.isArray(parsed.collected) ? parsed.collected : [],
    };
  } catch {
    return { discovered: [], collected: [] };
  }
};

// Discovery + collectible progress, persisted to localStorage so a returning
// visitor keeps what they found. Sets are exposed for O(1) lookups in render.
export const useProgress = () => {
  const [initial] = useState(readInitial);
  const [discovered, setDiscovered] = useState(() => new Set(initial.discovered));
  const [collected, setCollected] = useState(() => new Set(initial.collected));
  const visits = useRef(discovered);
  const fragments = useRef(collected);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ discovered: [...discovered], collected: [...collected] }),
      );
    } catch {
      /* Private mode still keeps progress in memory. */
    }
  }, [discovered, collected]);

  // Several events may arrive before React commits a frame.
  const discover = useCallback((id) => {
    if (visits.current.has(id)) return false;
    visits.current = new Set(visits.current).add(id);
    setDiscovered(visits.current);
    return true;
  }, []);
  const collect = useCallback((id) => {
    if (fragments.current.has(id)) return false;
    fragments.current = new Set(fragments.current).add(id);
    setCollected(fragments.current);
    return true;
  }, []);
  function reset() {
    visits.current = new Set();
    fragments.current = new Set();
    setDiscovered(visits.current);
    setCollected(fragments.current);
  }
  return { discovered, collected, discover, collect, reset };
};
