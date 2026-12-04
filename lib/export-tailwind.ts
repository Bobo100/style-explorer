import { type Palette } from "./types";
import { roleVarLines } from "./export-css";

export function exportTailwind(palette: Palette): string {
  const body = roleVarLines(palette)
    .map((l) => `  ${l}`)
    .join("\n");
  return `@theme {\n${body}\n}`;
}
