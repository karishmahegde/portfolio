/**
 * Skill logos, drawn into the page at build time (nothing loads from
 * outside). Logos are in the brand's colour, or in ink where that colour
 * is too faint on cream (below 2:1). Spec: style guide → Skills → Tool icons.
 */
import * as simpleIcons from 'simple-icons';

const CREAM = 'F2EADB';
const INK = '0E1320';
const MIN_CONTRAST = 2;

// Logos Simple Icons lacks (or has out of date), saved in the repo: in
// one colour with fill="currentColor", or in the brand's own colours when
// the official logo has several (e.g. Android Studio, Java).
const localIcons = import.meta.glob<string>('../assets/skills/icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function luminance(hex: string): number {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export interface SkillIcon {
  /** SVG markup. */
  svg: string;
  /** The colour currentColor draws in, e.g. "#61DAFB"; none for a multicolour logo. */
  color?: string;
}

export function skillIcon(slug: string, brandColor?: string): SkillIcon {
  const local = localIcons[`../assets/skills/icons/${slug}.svg`];
  let svg: string;
  let hex: string;
  if (local && !local.includes('currentColor')) return { svg: local };
  if (local) {
    if (!brandColor) throw new Error(`Skill icon "${slug}" needs a color in skills.yaml`);
    svg = local;
    hex = brandColor;
  } else {
    // Slugs map to export names: "nodedotjs" → siNodedotjs.
    const key = `si${slug[0].toUpperCase()}${slug.slice(1)}` as keyof typeof simpleIcons;
    const icon = simpleIcons[key] as simpleIcons.SimpleIcon | undefined;
    if (!icon?.path) throw new Error(`No Simple Icons logo "${slug}" and no file in src/assets/skills/icons/`);
    svg = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="${icon.path}"/></svg>`;
    hex = brandColor ?? icon.hex;
  }
  return { svg, color: `#${contrast(hex, CREAM) < MIN_CONTRAST ? INK : hex}` };
}
