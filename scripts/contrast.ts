// 按 ui-theme.css 和 brand.css 算换肤以后的对比度：node scripts/contrast.ts
// 要求见 workspace 仓库的 foundations/README.md“换肤”
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = ["ui-theme.css", "brand.css"].map((file) =>
  readFileSync(resolve(import.meta.dirname, "../src", file), "utf8"),
);
const light = new Map<string, string>();
const dark = new Map<string, string>();
for (const source of css) {
  // 主题里深色只有一段 @media，写在文件最后
  const at = source.indexOf("@media (prefers-color-scheme: dark)");
  const [base, night] = at < 0 ? [source, ""] : [source.slice(0, at), source.slice(at)];
  for (const [, name = "", value = ""] of base.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    light.set(name, value);
    // 后面的文件没有单独写深色时，@theme 里的浅色值压不过主题的深色
    if (!name.startsWith("--color-") || !dark.has(name)) dark.set(name, value);
  }
  for (const [, name = "", value = ""] of night.matchAll(/(--[\w-]+):\s*([^;]+);/g))
    dark.set(name, value);
}

type Mode = Map<string, string>;
const rgb = (mode: Mode, name: string): [number, number, number] => {
  let value = name.startsWith("#") ? name : (mode.get(name) ?? "");
  while (value.startsWith("var(")) value = mode.get(value.slice(4, -1)) ?? "";
  if (!/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`${name} 不是不透明的颜色：${value}`);
  return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as [number, number, number];
};
const luminance = (color: [number, number, number]) => {
  const [r, g, b] = color.map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (mode: Mode, a: string, b: string) => {
  const [x, y] = [luminance(rgb(mode, a)), luminance(rgb(mode, b))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const c = (name: string) => `--color-ui-${name}`;
const b = (step: number) => `--ui-palette-brand-${step}`;
const CHECKS: [Mode, "浅" | "深", string, string, number][] = [
  ...(["brand-solid", "brand-solid-hover", "brand-solid-pressed"] as const).flatMap(
    (solid) =>
      [
        [light, "浅", c("brand-on-solid"), c(solid), 4.5],
        [dark, "深", c("brand-on-solid"), c(solid), 4.5],
      ] as [Mode, "浅" | "深", string, string, number][],
  ),
  ...[b(50), b(100), c("bg-surface"), c("bg-page")].map(
    (bg) => [light, "浅", b(700), bg, 4.5] as [Mode, "浅", string, string, number],
  ),
  ...[b(900), b(950), c("bg-page"), c("bg-surface"), c("bg-raised")].map(
    (bg) => [dark, "深", b(300), bg, 4.5] as [Mode, "深", string, string, number],
  ),
  ...[c("bg-surface"), c("bg-page"), b(100)].map(
    (bg) => [light, "浅", b(600), bg, 3] as [Mode, "浅", string, string, number],
  ),
  ...[c("bg-page"), c("bg-surface"), c("bg-raised")].map(
    (bg) => [dark, "深", b(400), bg, 3] as [Mode, "深", string, string, number],
  ),
];
let failed = 0;
for (const [mode, label, fg, bg, need] of CHECKS) {
  const value = ratio(mode, fg, bg);
  if (value < need) failed++;
  console.log(`${value < need ? "✗" : "✓"} ${label} ${value.toFixed(2)} / ${need}  ${fg} 在 ${bg} 上`);
}
console.log(failed ? `${failed} 处不够` : "全部达到");
