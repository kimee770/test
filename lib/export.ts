import type { Swatch } from "./color";

export type ExportFormat = "tailwind" | "css" | "json" | "scss";

export function formatExport(
  swatches: Swatch[],
  format: ExportFormat,
  name = "brand"
): string {
  switch (format) {
    case "tailwind":
      return [
        `colors: {`,
        `  '${name}': {`,
        ...swatches.map((s) => `    '${s.step}': '${s.hex}',`),
        `  },`,
        `},`,
      ].join("\n");
    case "css":
      return [
        `:root {`,
        ...swatches.map((s) => `  --color-${name}-${s.step}: ${s.hex};`),
        `}`,
      ].join("\n");
    case "scss":
      return swatches.map((s) => `$${name}-${s.step}: ${s.hex};`).join("\n");
    case "json":
      return JSON.stringify(
        Object.fromEntries(swatches.map((s) => [s.step, s.hex])),
        null,
        2
      );
  }
}
