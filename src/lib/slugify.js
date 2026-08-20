// Pure string helpers — no Next.js / Firebase imports, so this file can be
// copied as-is into an Express + Node backend later.

export function slugifyBase(input) {
  return (
    (input || "celebrate")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40) || "celebrate"
  );
}

export function randomSuffix(len = 6) {
  return Math.random().toString(36).slice(2, 2 + len);
}
