// All positions are in the same pixel grid as the painted village.
export const sites = [
  {
    id: "about",
    x: 104,
    y: 192,
    label: "Diff’s home",
    section: "about",
    guide: "Diff",
    line: "Welcome! I’m Min Khant Than Swe. I build banking services in Bangkok and make things like this village in my spare time.",
  },
  {
    id: "projects",
    x: 232,
    y: 192,
    label: "Workshop",
    section: "projects",
    guide: "The maker",
    line: "Seven builds live here. Pick a project to see what it does.",
  },
  {
    id: "tech",
    x: 488,
    y: 192,
    label: "Academy",
    section: "tech",
    guide: "The teacher",
    line: "Choose a branch to light it on Diff’s skill tree.",
  },
  {
    id: "experiences",
    x: 616,
    y: 192,
    label: "Guild hall",
    section: "experiences",
    guide: "The guild keeper",
    line: "Diff built apps for freelance clients, worked on AI web apps at Lumonix, then went from intern to Java Developer at Sunline Technology.",
  },
  {
    id: "education",
    x: 144,
    y: 340,
    label: "University",
    section: "education",
    guide: "The librarian",
    line: "Diff graduated from Mae Fah Luang University with a 3.82 GPA. His team built RepoAI to turn plain English requests into GitHub workflows.",
  },
  {
    id: "contact",
    x: 576,
    y: 340,
    label: "Post office",
    section: "contact",
    guide: "The postmaster",
    line: "Have an idea for a project? Send Diff a note from the portfolio. He’s open to freelance work and collaboration.",
  },
];
export const gate = { id: "gate", x: 360, y: 184, label: "Moon gate" };
export const cat = { id: "cat", x: 416, y: 316, label: "Mochi" };
export const places = [...sites, gate, cat];
export const bugs = [
  { x: 60, y: 216 },
  { x: 660, y: 360 },
  { x: 248, y: 324 },
].map((p, i) => ({ ...p, id: "bug" + i, label: "Firefly " + (i + 1) }));
export const bridges = [224, 360, 496];
export const STEP = 4;
const offsets = [
  [0, 4],
  [4, 0],
  [0, -4],
  [-4, 0],
];
const snap = (n) => Math.round(n / STEP) * STEP;
export const door = (site) => ({
  x: site.x,
  y: site.y + (site === gate ? 12 : site.id.startsWith("bug") ? 0 : 8),
});
export function passable(x, y) {
  if (x < 40 || x > 680 || y < 192 || y > 384) return false;
  if (y >= 240 && y <= 284) return bridges.some((b) => Math.abs(x - b) <= 17);
  if (y >= 288 && y <= 340 && Math.abs(Math.abs(x - 360) - 216) <= 48) return false;
  if (y > 316 && y < 356 && Math.abs(x - 360) < 29) return false;
  return true;
}
// Breadth-first search is only run on a tap or map selection. Static collision
// cells keep both keyboard and touch routes on the same bridges and paths.
export function route(start, end) {
  const a = { x: snap(start.x), y: snap(start.y) };
  const goal = { x: snap(end.x), y: snap(end.y) };
  if (!passable(goal.x, goal.y)) return null;
  const queue = [a],
    seen = new Set([a.y * 1024 + a.x]);
  for (let i = 0; i < queue.length; i++) {
    let p = queue[i];
    if (p.x === goal.x && p.y === goal.y) {
      const path = [];
      while (p) {
        path.push({ x: p.x, y: p.y });
        p = p.prev;
      }
      return path;
    }
    for (const [dx, dy] of offsets) {
      const x = p.x + dx,
        y = p.y + dy,
        key = y * 1024 + x;
      if (seen.has(key) || !passable(x, y)) continue;
      seen.add(key);
      queue.push({ x, y, prev: p });
    }
  }
  return null;
}
export function loadSave() {
  try {
    const save = JSON.parse(localStorage.getItem("diff-village-v1") || "{}");
    return {
      stamps: sites.filter((s) => save.stamps?.includes(s.id)).map((s) => s.id),
      caught: bugs.filter((s) => save.caught?.includes(s.id)).map((s) => s.id),
      friend: !!save.friend && bugs.every((b) => save.caught?.includes(b.id)),
    };
  } catch {
    return { stamps: [], caught: [] };
  }
}
