import { parseHex } from "./contrast";
import { ROLES, type Palette, type Role } from "./types";

export function roleToVarName(role: Role): string {
  return "--color-" + role.replace(/([A-Z])/g, "-$1").toLowerCase();
}

export function roleVarLines(palette: Palette): string[] {
  return ROLES.map((role) => `${roleToVarName(role)}: ${palette.roles[role]};`);
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** 名稱不帶 `--color-`,所以不影響角色變數計數。 */
export function extraTokenLines(palette: Palette): string[] {
  const { primary, accent, text } = palette.roles;
  return [
    `--gradient-brand: linear-gradient(135deg, ${primary}, ${accent});`,
    `--shadow-sm: 0 1px 2px ${rgba(text, 0.08)};`,
    `--shadow-md: 0 6px 16px ${rgba(text, 0.12)};`,
  ];
}

export function exportCss(palette: Palette): string {
  const body = [...roleVarLines(palette), ...extraTokenLines(palette)]
    .map((l) => `  ${l}`)
    .join("\n");
  return `:root {\n${body}\n}`;
}
