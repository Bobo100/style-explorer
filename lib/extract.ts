import { hexToHsl, hslToHex } from "./color";
import { bestTextOn, parseHex, relativeLuminance } from "./contrast";
import type { Palette, Role } from "./types";

/** 跟 ImageData 同形,方便測試不依賴 DOM */
export interface PixelSource {
  data: Uint8ClampedArray | number[];
  width: number;
  height: number;
}

function toHex(r: number, g: number, b: number): string {
  const h = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

function hueDist(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export function extractColors(src: PixelSource, count = 6): string[] {
  const buckets = new Map<
    number,
    { n: number; r: number; g: number; b: number }
  >();
  const d = src.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a < 128) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const cur = buckets.get(key);
    if (cur) {
      cur.n++;
      cur.r += r;
      cur.g += g;
      cur.b += b;
    } else {
      buckets.set(key, { n: 1, r, g, b });
    }
  }
  return [...buckets.values()]
    .sort((x, y) => y.n - x.n)
    .slice(0, count)
    .map((c) => toHex(c.r / c.n, c.g / c.n, c.b / c.n));
}

/** 從一組主色挑出 primary / accent(取圖片裡實際的彩色),中性骨架則用主色相調出 → 配色又像那張圖。 */
export function rolesFromColors(colors: string[]): Record<Role, string> {
  const chromatic = colors
    .map((hex) => ({ hex, hsl: hexToHsl(hex) }))
    .filter((x) => x.hsl.s > 0.12 && x.hsl.l > 0.12 && x.hsl.l < 0.9)
    .sort((a, b) => b.hsl.s - a.hsl.s);

  const primary = chromatic[0]?.hex ?? "#4f46e5";
  const ph = hexToHsl(primary).h;

  const accentCand = chromatic.find((x) => hueDist(x.hsl.h, ph) > 35);
  const accent = accentCand?.hex ?? hslToHex(ph + 180, 0.55, 0.45);

  const roles: Record<Role, string> = {
    background: hslToHex(ph, 0.28, 0.975),
    surface: "#ffffff",
    text: hslToHex(ph, 0.2, 0.14),
    muted: hslToHex(ph, 0.12, 0.42),
    border: hslToHex(ph, 0.18, 0.9),
    primary,
    primaryFg: bestTextOn(primary),
    accent,
    accentFg: bestTextOn(accent),
  };
  return roles;
}

function moodFromHue(h: number): Palette["moods"] {
  if (h < 20 || h >= 330) return ["活力新創"];
  if (h < 50) return ["溫暖親切"];
  if (h < 160) return ["自然有機"];
  if (h < 200) return ["科技未來"];
  if (h < 260) return ["沉穩專業"];
  return ["優雅奢華"];
}

export function paletteFromImage(colors: string[], name = "從圖片取色"): Palette {
  const roles = rolesFromColors(colors);
  const swatch = [...colors]
    .sort((a, b) => relativeLuminance(b) - relativeLuminance(a))
    .slice(0, 4)
    .join("、");
  const ph = hexToHsl(roles.primary).h;
  parseHex(roles.primary);

  return {
    id: "from-image",
    name,
    moods: moodFromHue(ph),
    roles,
    blurb:
      "從你上傳的圖片 / Logo 取主色配出的一組,適合想讓網站跟既有視覺(品牌、照片、靈感圖)一致的情境。",
    why: `主色取自圖片裡最鮮明的顏色(${swatch});背景、文字、邊框依主色相自動調出,整組調性跟原圖一致。對比不足可一鍵修到 AA / AAA。`,
    roleUsage: {
      primary: "取自圖片的主色,主要按鈕與重點",
      accent: "圖片裡的另一個顏色,次要強調",
      background: "依主色相調出的極淺底,不搶圖片的色",
    },
    custom: true,
  };
}
