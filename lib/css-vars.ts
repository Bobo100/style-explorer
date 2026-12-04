import type { CSSProperties } from "react";
import { ROLES, type Palette, type Role } from "./types";

export function appVarName(role: Role): string {
  return "--app-" + role.replace(/([A-Z])/g, "-$1").toLowerCase();
}

export function paletteStyleVars(palette: Palette): CSSProperties {
  const out: Record<string, string> = {};
  for (const role of ROLES) out[appVarName(role)] = palette.roles[role];
  return out as CSSProperties;
}
