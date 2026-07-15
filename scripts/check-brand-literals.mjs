import { execFileSync } from "node:child_process";

const allowed = [
  "apps/mobile/config/brand.ts",
  "docs/",
  "CODEX.md",
  "scripts/check-brand-literals.mjs",
];

let output = "";
try {
  output = execFileSync(
    "rg",
    ["-n", "--hidden", "--glob", "!.git/**", "Humbird", "."],
    {
      encoding: "utf8",
    },
  );
} catch (error) {
  if (error.status === 1) process.exit(0);
  throw error;
}

const violations = output
  .trim()
  .split("\n")
  .filter(Boolean)
  .filter((line) => {
    const path = line.slice(0, line.indexOf(":")).replace(/^\.\//, "");
    return !allowed.some((entry) =>
      entry.endsWith("/") ? path.startsWith(entry) : path === entry,
    );
  });

if (violations.length > 0) {
  console.error("Brand literal found outside approved files:");
  console.error(violations.join("\n"));
  process.exit(1);
}
