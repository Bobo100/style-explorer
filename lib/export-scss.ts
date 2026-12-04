import { ROLES, type Palette } from "./types";
import { extraTokenLines, roleToVarName } from "./export-css";

export function exportScss(palette: Palette): string {
  const colors = ROLES.map(
    (role) =>
      `${roleToVarName(role).replace(/^--/, "$")}: ${palette.roles[role]};`,
  );
  const extras = extraTokenLines(palette).map((l) => l.replace(/^--/, "$"));
  return [...colors, ...extras].join("\n");
}
