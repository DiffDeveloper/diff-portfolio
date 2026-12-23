import { sites, bridges, bugs } from "./map.js";

export const makeCanvas = (w, h) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
};
const r = Math.round;
function paint(c, seed = 67) {
  const rand = (n) =>
    Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(r(x), r(y), r(w), r(h));
  }
  function line(x, y, a, b, color, n = 1) {
    const length = Math.max(Math.abs(x - a), Math.abs(y - b), 1);
    for (let i = 0; i <= length; i++)
      box(x + ((a - x) * i) / length, y + ((b - y) * i) / length, n, n, color);
  }
  function oval(x, y, w, h, color) {
    for (let i = -h; i <= h; i++) {
      const d = r(w * Math.sqrt(1 - (i * i) / (h * h)));
      box(x - d, y + i, 2 * d + 1, 1, color);
    }
  }
  function glow(x, y, radius, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    // Fade to the same hue at zero opacity to avoid a gray fringe on pale skies.
    g.addColorStop(1, color.slice(0, 7) + "00");
    box(x - radius, y - radius, radius * 2, radius * 2, g);
  }
  return { box, line, oval, rand, glow };
}

function scenery(day) {
  const canvas = makeCanvas(832, 528),
    c = canvas.getContext("2d");
  c.translate(56, 48);
  const { box, line, oval, rand, glow } = paint(c);
  const ink = "#140f27",
    wood = "#472337",
    brick = "#9e4341",
    red = "#df5942",
    gold = "#ffc16a",
    cream = "#ffe9a8";
  const grass = day ? "#86a97b" : "#193b4b",
    path = day ? "#e6bd94" : "#514359";
  // Painted sky, clouds, moon and the tiled ridges of the distant temple.
  for (let i = 0; i < 36; i++) {
    const t = i / 36;
    box(
      -56,
      i * 5 - 48,
      832,
      5,
      day
        ? "hsl(" + (340 + t * 40) + " 68% " + (81 + t * 12) + "%)"
        : "hsl(" + (240 + t * 33) + " 48% " + (10 + 32 * t) + "%)",
    );
  }
  if (!day)
    for (let i = 0; i < 260; i++) {
      const x = rand(830) - 56,
        y = rand(132);
      box(x, y, 1, 1, i % 2 ? "#ffecda" : "#af91d7");
      if (i % 20 === 0) {
        line(x - 1, y, x + 1, y, "#ffe5e1");
        line(x, y - 1, x, y + 1, "#ffe5e1");
      }
    }
  glow(360, 62, 81, day ? "#fff7b2" : "#ffab866e");
  oval(360, 62, 25, 25, day ? "#ffe790" : "#ffdbac");
  oval(360, 61, 23, 23, day ? "#fffbca" : "#fff1cd");
  if (!day)
    for (const [x, y, w, h] of [
      [351, 52, 4, 3],
      [346, 57, 2, 2],
      [373, 68, 3, 2],
      [369, 72, 2, 1],
    ])
      oval(x, y, w, h, "#ffe1b9");
  for (let i = 0; i < 30; i++) {
    const x = rand(880) - 80,
      y = 46 + rand(55);
    const tint = day ? "#ffffff85" : "#e892a645";
    for (let j = 0; j < 4; j++) box(x + rand(25), y + j * 2, 15 + rand(60), 2, tint);
  }
  for (let j = 0; j < 3; j++) {
    let noise = 0;
    for (let x = -56; x < 776; x += 2) {
      noise = noise * 0.89 + rand(5) - 2;
      const y =
        97 + j * 15 + Math.sin(x * 0.027 + j * 3) * 14 + Math.sin(x * 0.064 + j) * 6 + noise;
      box(
        x,
        y,
        2,
        100,
        day ? ["#dea6ac", "#b88494", "#786579"][j] : ["#513f75", "#342e59", "#202342"][j],
      );
      if (j > 0 && rand(3) === 0) box(x, y - 3 - rand(7), 2, 14, day ? "#7b6274" : "#272644");
    }
  }
  function pagoda(x, y, w) {
    const dark = day ? "#5d465e" : "#191831";
    line(x, y - 5, x, y - 76, dark, 2);
    for (let j = 0; j < 4; j++) {
      const b = y - j * 13,
        k = w - j * 3;
      box(x - k * 0.58, b - 11, k * 1.16, 15, dark);
      for (let i = -2; i <= 2; i++) box(x + i * 4, b - 7, 2, 3, gold);
      for (let i = 0; i < 8; i++) box(x - k + i * 2, b - 9 - i, 2 * k - 4 * i, 1, dark);
      for (const d of [-1, 1]) line(x + d * k, b - 12, x + d * (k - 6), b - 9, dark, 2);
    }
  }
  pagoda(286, 136, 23);
  pagoda(683, 130, 26);
  pagoda(34, 140, 20);
  for (let i = 0; i < 155; i++) {
    const x = rand(834) - 56,
      y = 117 + rand(30);
    box(x, y, 9 + rand(16), 35, day ? "#805975" : "#211838");
    box(x + 2, y + 3, 4, 2, "#ffa24e");
  }
  box(-56, 144, 832, 340, grass);
  // Grass blades, moss, flowers and paths.
  for (let i = 0; i < 10500; i++) {
    const x = rand(832) - 56,
      y = 146 + rand(329);
    box(
      x,
      y,
      rand(4) + 1,
      rand(2) + 1,
      day ? ["#668d6a", "#a3bc82", "#d1d88c"][i % 3] : ["#112c41", "#184653", "#326054"][i % 3],
    );
    if (i % 33 === 0) box(x, y - 2, 2, 2, i % 2 ? "#f099a2" : "#f5c678");
  }
  function pave(x, y, w, h) {
    box(x - 2, y - 2, w + 4, h + 4, day ? "#98765c" : "#322f46");
    box(x, y, w, h, path);
    for (let i = 0; i < (w * h) / 23; i++) {
      const a = x + rand(w),
        b = y + rand(h);
      box(a, b, 2 + rand(4), 1 + rand(2), i % 2 ? "#ffd1aa20" : "#36133731");
    }
  }
  pave(60, 199, 600, 33);
  pave(64, 353, 592, 29);
  for (const x of bridges) pave(x - 15, 212, 30, 164);
  pave(308, 158, 104, 65);
  pave(192, 297, 336, 23);
  for (const { x, y } of sites) pave(x - 18, y - 4, 36, 32);
  for (let i = 0; i < 6; i++) {
    const w = 34 + i * 3,
      y = 172 + 4 * i;
    box(360 - w, y, 2 * w, 4, "#443951");
    box(360 - w, y, 2 * w, 2, "#8f7782");
    for (let k = 0; k < 4; k++) box(360 - w + rand(2 * w), y, 1, 2, "#5d5062");
  }
  function tree(x, y, size, pink) {
    const bark = day ? "#4b3542" : "#211933";
    oval(x, y, size, 5, "#130f2f70");
    box(x - 4, y - size, 8, size, bark);
    box(x - 2, y - size, 2, size, "#634053");
    for (let d = -1; d <= 1; d += 2) {
      line(x, y - 10, x + d * size * 0.6, y - size, bark, 4);
      line(x, y - 3, x + d * 7, y, bark, 3);
    }
    const palette = pink
      ? day
        ? ["#ad566f", "#e1829c", "#ffbace", "#ffe7e2"]
        : ["#491e48", "#8f335b", "#ce537c", "#fa92a4"]
      : day
        ? ["#174750", "#307163", "#55945e", "#89b864"]
        : ["#101c35", "#123248", "#1f4a52", "#36635f"];
    for (let j = 0; j < 20; j++) {
      const a = rand(size * 2) - size,
        b = y - size * 0.75 - rand(size * 0.9) - Math.max(0, size - Math.abs(a)) * 0.41;
      const rad = 6 + rand(8);
      oval(x + a, b, rad + 1, rad - 2, palette[0]);
      oval(x + a, b - 2, rad, rad - 4, palette[1]);
      for (let k = 0; k < 36; k++) {
        const u = rand(rad * 2) - rad,
          v = rand(rad) - rad;
        if (u * u + v * v > rad * rad) continue;
        box(x + a + u, b + v - 1, rand(4) + 1, rand(3) + 1, palette[rand(3) + 1]);
      }
    }
  }
  for (let i = 0; i < 36; i++) {
    const x = i * 25 - 70;
    if (Math.abs(x - 360) > 42)
      tree(x, 161 + rand(23), 12 + rand(10), day ? i % 3 !== 0 : i % 5 === 0);
  }
  for (const x of [30, 166, 300, 420, 554, 690])
    tree(x, 184, x === 30 || x === 690 ? 36 : 21, true);
  function lamp(x, y, post = false) {
    if (post) {
      box(x - 3, y - 2, 7, 3, ink);
      box(x - 1, y - 29, 3, 28, wood);
      y -= 23;
    }
    box(x - 4, y - 7, 9, 15, ink);
    box(x - 5, y - 4, 11, 9, brick);
    box(x - 4, y - 5, 9, 11, "#f85832");
    box(x - 3, y - 4, 7, 8, gold);
    box(x - 2, y - 4, 3, 7, cream);
    box(x - 4, y - 1, 9, 1, "#eb713c");
    box(x - 4, y + 2, 9, 1, "#eb713c");
    box(x, y + 8, 1, 3, red);
    if (!day) glow(x, y, 30, "#ff782a69");
  }
  function roof(x, y, w, h, tint) {
    for (let i = 0; i < h; i++) {
      const span = w - r((h - i) * 0.79);
      const color = [ink, tint, "#545079", tint][i % 4];
      box(x - span, y + i, 2 * span + 1, 1, color);
      if (i % 4 === 1) for (let a = -span; a < span; a += 6) box(x + a, y + i, 2, 2, "#17152f");
    }
    for (const d of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const cy = y + h - 1 - r((12 - i) ** 2 / 18);
        box(x + d * (w - i), cy, 1, 5, ink);
        box(x + d * (w - i), cy, 1, 1, "#ab8094");
      }
    }
    box(x - w + 8, y + h, 2 * w - 15, 3, ink);
    box(x - w + 11, y + h + 2, 2 * w - 21, 1, "#a54144");
    box(x - w + h * 0.78, y, 2 * w - h * 1.56, 2, "#82718c");
  }
  function house(site, i) {
    const { x, y } = site,
      w = i === 4 ? 49 : 41,
      h = [66, 58, 71, 76, 64, 60][i];
    const tint = ["#263050", "#532743", "#243756", "#2e284b", "#302d5b", "#682939"][i];
    oval(x, y, w + 10, 7, "#130d26a0");
    if (!day) glow(x, y, 55, "#ff783546");
    box(x - w, y - h, w * 2, h, ink);
    box(x - w + 3, y - h + 3, w * 2 - 6, h - 6, wood);
    for (let j = -w + 4; j < w; j += 5) box(x + j, y - h + 7, 2, h - 11, "#673338");
    function windowPane(a, b, width, height) {
      box(a - 2, b - 2, width + 4, height + 4, ink);
      box(a, b, width, height, day ? "#ecb070" : "#ff9949");
      box(a, b + 2, width, height - 5, cream);
      for (let j = 3; j < width; j += 5) box(a + j, b, 1, height, "#a94d32");
      for (let j = 3; j < height; j += 4) box(a, b + j, width, 1, "#c96735");
      if (!day) glow(a + width / 2, b + height / 2, 24, "#ff9b3940");
    }
    for (let j = -1; j <= 1; j++) windowPane(x + j * 19 - 7, y - h + 13, 14, 10);
    roof(x, y - h - 5, w + 2, 16, tint);
    for (const d of [-1, 1]) {
      windowPane(x + (d < 0 ? -w + 6 : 15), y - 25, w - 21, 16);
      box(x + d * (w - 3), y - 36, 3, 36, brick);
      box(x + d * 12, y - 24, 2, 24, brick);
    }
    box(x - 10, y - 26, 21, 25, ink);
    windowPane(x - 8, y - 24, 17, 19);
    box(x, y - 24, 1, 21, wood);
    roof(x, y - 43, w + 9, 14, tint);
    for (let j = 0; j < 5; j++)
      box(x - 12 + 5 * j, y - 27, 4, 10 + (j % 2), i % 2 ? "#b23840" : "#283665");
    box(x - 2, y - 24, 5, 3, cream);
    box(x - 19, y - 3, 39, 4, ink);
    box(x - 17, y - 3, 35, 2, "#96534a");
    for (const d of [-1, 1]) lamp(x + (w - 5) * d, y - 23);
    if (i === 5) {
      box(x + 24, y - 6, 4, 11, wood);
      box(x + 18, y - 13, 15, 10, red);
      box(x + 21, y - 10, 9, 2, ink);
    }
  }
  sites.slice(0, 4).forEach(house);
  // Vermilion gate, braided rope and folded paper streamers.
  for (const d of [-1, 1]) {
    const a = 360 + d * 24;
    box(a - 5, 117, 10, 67, ink);
    box(a - 4, 117, 7, 60, brick);
    box(a - 3, 117, 3, 58, red);
    box(a - 7, 176, 14, 7, ink);
    box(a - 6, 177, 12, 2, "#806478");
    line(a, 138, 360, 144, gold);
    for (let i = 0; i < 3; i++)
      line(a - d * (i * 7 + 4), 140 + i * 2, a - d * (i * 7 + 5), 146 + i * 2, cream, 2);
    lamp(a + d * 10, 150);
  }
  box(323, 130, 74, 6, ink);
  box(324, 130, 72, 4, red);
  box(321, 114, 78, 8, brick);
  box(321, 114, 78, 4, red);
  for (let x = -45; x <= 45; x++) {
    const y = 108 - r((x / 18) ** 2);
    box(360 + x, y, 1, 7, ink);
    box(360 + x, y, 1, 1, "#896e8c");
  }
  box(354, 116, 12, 18, gold);
  box(355, 117, 10, 16, ink);
  box(359, 120, 2, 10, gold);
  box(357, 124, 6, 2, gold);

  for (let i = 0; i < 12; i++)
    for (const d of [-1, 1])
      tree(4 + rand(14) + (d > 0 ? 690 : 0), 210 + i * 21, 16 + rand(9), i % 3 === 1);
  for (let i = 0; i < 30; i++) tree(-50 + 30 * i, 439 + rand(22), 21 + rand(10), i % 4 === 0);
  for (const x of [61, 274, 446, 659]) tree(x, 304, 21, true);
  // Stone banks and water reflections.
  box(-56, 239, 832, 49, ink);
  for (let i = 0; i < 104; i++) {
    const x = i * 8 - 56;
    for (const y of [239, 283]) {
      box(x, y, 7, 5, "#48405b");
      box(x, y, 7, 2, "#8d7790");
    }
  }
  box(-56, 245, 832, 38, day ? "#72abab" : "#183556");
  for (let i = 0; i < 1300; i++) {
    const x = rand(832) - 56,
      y = 245 + rand(36);
    box(x, y, rand(10) + 1, 1, i % 2 ? "#53a1b84a" : "#060d3645");
  }
  for (const x of [75, 170, 266, 322, 398, 454, 550, 645]) {
    lamp(x, 239, true);
    for (let i = 0; i < 24; i++)
      box(x + rand(12) - 7, 245 + rand(30), 2 + rand(6), 1, day ? "#ffeaa740" : "#ffb47e85");
  }
  for (const x of bridges) {
    box(x - 23, 237, 46, 53, ink);
    for (let i = 0; i < 13; i++) {
      box(x - 21, 238 + i * 4, 42, 3, "#95524a");
      box(x - 18, 238 + i * 4, 36, 1, "#d58157");
    }
    for (const d of [-1, 1]) {
      box(x + 20 * d, 230, 3, 56, brick);
      box(x + 20 * d, 230, 1, 56, red);
      for (let j = 0; j < 4; j++) {
        const a = x + 21 * d,
          b = 230 + 16 * j;
        box(a - 3, b, 6, 11, ink);
        box(a - 2, b + 1, 4, 7, brick);
        box(a - 2, b, 4, 2, gold);
      }
    }
  }
  // The river passes behind the two southern rooftops.
  sites.slice(4).forEach((site, i) => house(site, i + 4));
  // Stone basin and bronze pedestal for the floating core.
  oval(360, 340, 31, 14, ink);
  oval(360, 336, 30, 14, "#746683");
  oval(360, 334, 29, 13, "#b8959c");
  oval(360, 334, 26, 11, "#244c69");
  oval(360, 333, 21, 7, "#68a4ac");
  oval(360, 332, 19, 6, "#244c69");
  box(353, 319, 14, 16, ink);
  box(355, 319, 10, 14, brick);
  box(350, 319, 20, 4, wood);
  box(350, 318, 20, 2, gold);
  for (const a of [192, 304, 416, 528]) lamp(a, 377, true);
  for (let i = 0; i < 620; i++) {
    const x = rand(699) + 10,
      y = 165 + rand(229);
    if ((y > 195 && y < 238) || y > 349) box(x, y, 2, 1, i % 2 ? "#f89ab882" : "#e8807b55");
  }
  return canvas;
}

const sprite = [
  "     hhhhhhh    ",
  "   hhbbbbbbbhh  ",
  "  hbccccbbbbbbh ",
  " hbbccbbbbbbbbh ",
  " hbbbbbbhhhhbbhh",
  " hbbbhhhsssshhbh",
  " hbhhsssssssssbh",
  " hshhhhsshhhhsbh",
  " hshewheehwehssh",
  " hshhhhsshhhhs  ",
  "  hssssttssssh  ",
  "   hssssssssh   ",
  "  hhrroooorrhh  ",
  " hnnnrrrrrrnnnh ",
  " hnmnmrrnnnmnmh ",
  " hsnmnrrnnnmssh ",
  "  hhmmmmmmmmhh  ",
  "   hnnhhhhnnh   ",
  "   hwwh  hwwh   ",
  "   hhhh  hhhh   ",
];
const colors = {
  h: "#130f23",
  c: "#9d6854",
  b: "#503040",
  s: "#ffbf8e",
  t: "#c36b51",
  w: "#fff6da",
  e: "#201531",
  n: "#242140",
  m: "#575184",
  r: "#df5346",
  o: "#ffad5e",
};
function avatar(c, x, y, dir, stride, scale = 1) {
  const { box, oval } = paint(c);
  const side = dir === "left" || dir === "right";
  oval(x, y, 9 * scale, 2 * scale, "#120a24a0");
  c.save();
  c.translate(r(x), r(y));
  c.scale((dir === "left" ? -1 : 1) * scale, scale);
  sprite.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      let key = row[i];
      if (key === " ") continue;
      if (dir === "up" && j >= 5 && j <= 10 && i > 1 && i < 14) key = j === 10 ? "h" : "b";
      if (side && j >= 5 && j < 11 && i < 8) key = i < 2 ? "h" : "b";
      const dy = j >= 17 ? (i > 7 ? stride : -stride) : 0;
      box(
        i - 8 + (side && j < 12 ? 1 : 0),
        j - 20 + Math.min(0, dy) - Math.abs(stride),
        1,
        1,
        colors[key],
      );
    }
  });
  if (dir === "up") {
    box(-5, -8, 10, 6, "#251733");
    box(-4, -7, 8, 4, "#9b4d45");
    box(-1, -6, 2, 2, "#ffda80");
  }
  if (side) {
    box(-11, -7, 6, 2, colors.r);
    box(-12, -6, 3, 2, colors.o);
  }
  c.restore();
}

export function drawRoom(canvas, index, day) {
  const c = canvas.getContext("2d");
  const { box, line, glow, oval } = paint(c);
  box(0, 0, 240, 76, "#321e37");
  for (let i = 0; i < 15; i++) {
    box(i * 16, 49, 15, 27, "#875145");
    for (let y = 51; y < 76; y += 5) box(i * 16, y, 15, 1, "#a16750");
  }
  for (let i = 0; i < 10; i++) {
    box(i * 24, 5, 21, 38, "#b96445");
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 6; k++) box(i * 24 + j * 5 + 1, 6 + k * 6, 4, 5, "#f9b977");
  }
  for (const x of [6, 175]) {
    box(x, 4, 58, 47, "#190f28");
    for (let y = 6; y < 46; y += 13) {
      box(x, y + 10, 58, 2, "#904842");
      for (let j = 0; j < 10; j++)
        box(
          x + j * 5 + 4,
          y + (j % 3),
          4,
          10 - (j % 3),
          ["#c25952", "#496890", "#ba865a", "#6b415c"][(index + j + y) % 4],
        );
    }
  }
  box(67, 7, 106, 37, day ? "#ffcecb" : "#29315b");
  oval(124, 21, 13, 13, "#fff2af");
  for (let i = 0; i < 106; i++) {
    const h = 10 + r(5 * Math.sin(i / 8));
    box(67 + i, 44 - h, 1, h, day ? "#b07786" : "#723f66");
  }
  for (let x = 67; x < 174; x += 26) box(x, 4, 3, 42, "#4c2535");
  for (const x of [41, 198]) {
    line(x, 0, x, 14, "#120c27");
    oval(x, 18, 6, 8, "#fd5d37");
    box(x - 3, 13, 7, 10, "#ffc96c");
    glow(x, 20, 24, "#ff8c4260");
  }
  avatar(c, 120, 69, "down", 0, 2);
  box(63, 60, 114, 16, "#432037");
  box(61, 57, 118, 5, "#ad5d45");
  box(61, 56, 118, 2, "#ffbb6a");
  for (let i = 0; i < 3; i++) box(76 + i, 53 - i * 3, 16, 3, ["#bf4640", "#f4c87d", "#584384"][i]);
  box(149, 48, 10, 8, "#f6deb7");
  box(151, 48, 6, 1, "#351c30");
}
export function createArt(day) {
  const area = scenery(day);
  return function render(c, actor, t, save) {
    c.drawImage(area, -56, -48);
    const { box, oval, glow, line, rand } = paint(c);
    for (let i = 0; i < 75; i++) {
      const x = rand(800) - 40,
        y = 246 + rand(36);
      if (y >= 269 && Math.abs(Math.abs(x - 360) - 216) < 58) continue;
      if (!bridges.some((b) => Math.abs(b - x) < 30))
        box(x + 4 * Math.sin(i + t), y, 4 + 3 * Math.cos(i + t), 1, "#ade6fa85");
    }
    for (const [x, y] of [
      [150, 258],
      [402, 262],
      [561, 259],
    ]) {
      const dx = r(x + Math.sin(t * 0.42 + x) * 27),
        dy = y + r(4 * Math.cos(t + x));
      oval(dx, dy, 4, 1, "#ffe7b1");
      box(dx - 2, dy, 4, 1, "#ff7d4b");
      box(dx + 5, dy - 1, 1, 3, "#f79971");
    }
    const ready = save.stamps.length === sites.length;
    if (ready) {
      glow(360, 159, 44, day ? "#ffdfc598" : "#defcff98");
      oval(360, 163, 16, 21, day ? "#ffdfa1" : "#7bd5ee");
      oval(360, 163, 14, 20, day ? "#742f53" : inkColor);
      for (let i = 0; i < 14; i++)
        box(360 + Math.sin(t + i) * 12, 180 - ((i * 7 + t * 6) % 35), 1, 2, "white");
    }
    const sy = r(304 + 2 * Math.sin(t * 2));
    glow(360, sy, 23, day ? "#ffdcbb61" : "#b8e4ff61");
    oval(360, sy, 9, 9, inkColor);
    oval(360, sy, 8, 8, day ? "#ffccce" : "#d1e6ff");
    oval(362, sy - 1, 6, 6, day ? "#833959" : "#363452");
    oval(359, sy - 3, 4, 3, day ? "#d88494" : "#7675ab");
    line(350, sy + 5, 370, sy - 5, "#ffe9e4", 2);
    box(355, sy - 5, 3, 2, "white");
    const catX = save.friend ? actor.x - 16 : 416,
      catY = save.friend ? actor.y + 4 : 316;
    oval(catX, catY, 7, 2, "#160d3388");
    box(catX - 4, catY - 9, 9, 9, "#ffa648");
    box(catX - 4, catY - 12, 2, 4, "#f07b42");
    box(catX + 3, catY - 12, 2, 4, "#f07b42");
    box(catX - 3, catY - 4, 7, 4, "#fff0bf");
    box(catX - 2, catY - 7, 1, 2, inkColor);
    box(catX + 2, catY - 7, 1, 2, inkColor);
    line(catX + 5, catY - 2, catX + 8, catY - 6 + Math.sin(3 * t) * 2, "#e87e40", 2);
    for (const b of bugs) {
      if (save.caught.includes(b.id)) continue;
      const y = b.y - 6 + r(Math.sin(t * 3) * 3);
      glow(b.x, y, 18, "#fbff61b0");
      box(b.x - 2, y - 2, 5, 5, "#ffef71");
      box(b.x - 4, y - 3, 3, 2, creamColor);
      box(b.x + 2, y - 3, 3, 2, creamColor);
    }
    glow(actor.x, actor.y - 5, 23, "#ffbb5848");
    avatar(c, actor.x, actor.y, actor.dir, actor.step);
    for (let i = 0; i < 83; i++) {
      const x = ((rand(830) + t * 5 + 10 * Math.sin(i + t * 0.75)) % 830) - 55,
        y = ((rand(460) + t * (6 + (i % 6))) % 456) - 24;
      if (i % 4 === 0 && !day) {
        glow(x, y, 6, "#f6eb8566");
        box(x, y, 1, 1, "#ffed8c");
      } else if (day) {
        box(x, y, 3, 1, i % 2 ? "#fff4e7" : "#ffaac0");
        box(x + 1, y + 1, 2, 1, "#ec839a");
      } else box(x, y, 2, 1, i % 2 ? "#ffbbaa" : "#e785a3");
    }
  };
}
const inkColor = "#140f27",
  creamColor = "#fff5d8";
