// 粗調的鈍刀(會影響對比),調完可用一鍵修 AA/AAA 補回可讀性。
import { hexToHsl, hslToHex } from "./color";
import { ROLES, type Palette, type Role } from "./types";

export interface Tweak {
  lightness: number; // 明度位移
  saturation: number; // 彩度倍率(1 = 不變)
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function tweakPalette(p: Palette, { lightness, saturation }: Tweak): Palette {
  const roles = {} as Record<Role, string>;
  for (const role of ROLES) {
    const { h, s, l } = hexToHsl(p.roles[role]);
    roles[role] = hslToHex(h, clamp01(s * saturation), clamp01(l + lightness));
  }
  return { ...p, roles, custom: true };
}
