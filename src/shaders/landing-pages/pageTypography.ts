import { useMemo } from "react";

/* ═══════════════════════════════════════════════════════════════════════
   Typography and colour controls for the packaged landing pages.

   Every page here is a complete authored document served byte-for-byte
   inside a sandboxed frame, so nothing may be rewritten on the way in.
   The controls work the only way that leaves the document untouched: one
   stylesheet appended to the frame's own <head> once it has loaded, which
   restates the page's own selectors with the chosen values.

   At their defaults every override restates exactly what the page already
   says, so a prop-less render paints the authored page and nothing else —
   the same contract Trochil's controls hold.

   Fonts are the one thing a stylesheet cannot conjure. Each page keeps its
   authored face as the first option and its default, and the three shared
   alternatives are only fetched from Google Fonts once one of them is
   actually chosen. So a page that ships self-contained stays request-free
   until the moment you ask it for a face it does not carry.
   ═══════════════════════════════════════════════════════════════════════ */

export type PageFont = {
  value: string;
  label: string;
  stack: string;
  /** Google Fonts css2 family spec. Absent for a face the page already carries. */
  google?: string;
};

/** The three shared alternatives, offered by every page in this family. */
export const INSTRUMENT_SERIF: PageFont = {
  value: "instrument-serif",
  label: "Instrument Serif",
  stack: '"Instrument Serif", Georgia, serif',
  google: "Instrument+Serif",
};

export const NEWSREADER: PageFont = {
  value: "newsreader",
  label: "Newsreader",
  stack: '"Newsreader", Georgia, serif',
  google: "Newsreader:wght@200..700",
};

export const GEIST: PageFont = {
  value: "geist",
  label: "Geist",
  stack: '"Geist", system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif',
  google: "Geist:wght@100..900",
};

export type PageTypographyProps = {
  headingFont?: string;
  bodyFont?: string;
  headingWeight?: string;
  bodyWeight?: string;
  primaryColor?: string;
  headingSize?: number;
  bodySize?: number;
  headingLetterSpacing?: number;
};

/** Resolved, clamped values plus the colour helpers a recipe writes its CSS with. */
export type PageTypography = {
  heading: string;
  body: string;
  headingWeight: string;
  bodyWeight: string;
  primary: string;
  headingSize: number;
  bodySize: number;
  headingLetterSpacing: number;
  /**
   * Move one of the page's authored colours by the same shift the primary
   * took. Keeps a palette's internal relationships — a lighter tint stays
   * the lighter tint — instead of flattening every accent onto one hex.
   */
  retone: (hex: string) => string;
  /** The same shift applied to an authored `rgb()` / `rgba()` string, alpha kept. */
  retoneRgba: (color: string) => string;
  /**
   * A filter that carries an authored colour onto the primary, for the parts
   * of a page painted in WebGL where no CSS variable can reach.
   * Returns "none" while the primary is untouched.
   */
  filter: (baseHex?: string) => string;
};

export type PageInlineStyleOverride = {
  selector: string;
  styles: Readonly<Record<string, string>>;
};

export type PageTypographyRecipe = {
  headingFonts: readonly PageFont[];
  bodyFonts: readonly PageFont[];
  /** Offered weights, in slider order, and the one the page is authored at. */
  headingWeights: readonly string[];
  headingWeight: string;
  bodyWeights: readonly string[];
  bodyWeight: string;
  /** The page's authored primary, and the base every retone and filter is measured from. */
  primaryColor: `#${string}`;
  /** [min, default, max] */
  headingSize: readonly [number, number, number];
  bodySize: readonly [number, number, number];
  headingLetterSpacing: readonly [number, number, number];
  css: (type: PageTypography) => string;
  inlineStyles?: (type: PageTypography) => readonly PageInlineStyleOverride[];
};

export type LandingPageCustomization = {
  css: string;
  /** Set only when a chosen face has to be fetched. */
  fontHref?: string;
  /**
   * Used only by preserved pages whose authored typography lives in element
   * style attributes. Appended CSS cannot outrank those attributes without
   * priority overrides, so these values are applied to the loaded DOM while the
   * packaged HTML file itself remains byte-exact.
   */
  inlineStyles?: readonly PageInlineStyleOverride[];
};

/* ═══════════════════════════════════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════════════════════════════════ */

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function parseHex(hex: string, fallback: string) {
  if (typeof hex !== "string") return fallback;
  const match = hex.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i);
  if (!match) return fallback;
  const norm = match[1].toLowerCase();
  return `#${norm.length === 3 ? norm.replace(/./g, (c) => c + c) : norm}`;
}

function hexToHsl(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h =
    ((max === r ? (g - b) / d % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
  return { h, s, l };
}

function hslToHex({ h, s, l }: { h: number; s: number; l: number }) {
  const a = (1 - Math.abs(2 * l - 1)) * s;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(clamp01(v) * 255);
  };
  return `#${[f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function hslDiff(from: string, to: string) {
  const a = hexToHsl(from);
  const b = hexToHsl(to);
  return {
    hue: b.h - a.h,
    saturation: a.s > 0.01 ? Math.min(3, b.s / a.s) : 1,
    lightness: a.l > 0.01 ? Math.min(3, b.l / a.l) : 1,
  };
}

function findFont<T extends { value: string }>(value: string, list: readonly T[]): T {
  return list.find((f) => f.value === value) ?? list[0];
}

function allowWeight<T extends string>(value: T, list: readonly T[], fallback: T): T {
  return list.includes(value) ? value : fallback;
}

function clampSize(value: number, [min, def, max]: readonly [number, number, number]) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : def;
}

function buildFontHref(fonts: (PageFont | undefined)[]) {
  const families = [...new Set(fonts.map((f) => f?.google).filter((f): f is string => !!f))];
  if (!families.length) return undefined;
  return `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join("&")}&display=swap`;
}

/* ═══════════════════════════════════════════════════════════════════════
   Public API
   ═══════════════════════════════════════════════════════════════════════ */

/** Peel the eight control props off a page's props so the rest can go straight to the frame. */
export function splitTypographyProps<T extends PageTypographyProps>(props: T): readonly [PageTypographyProps, Omit<T, keyof PageTypographyProps>] {
  const { headingFont, bodyFont, headingWeight, bodyWeight, primaryColor, headingSize, bodySize, headingLetterSpacing, ...rest } = props;
  return [
    {
      headingFont,
      bodyFont,
      headingWeight,
      bodyWeight,
      primaryColor,
      headingSize,
      bodySize,
      headingLetterSpacing,
    },
    rest,
  ];
}

/** Resolve the override stylesheet from a recipe + user props. */
export function usePageTypography(recipe: PageTypographyRecipe, props: PageTypographyProps): LandingPageCustomization {
  return useMemo(() => {
    const headingFont = findFont(props.headingFont ?? "", recipe.headingFonts);
    const bodyFont = findFont(props.bodyFont ?? "", recipe.bodyFonts);
    const primary = parseHex(props.primaryColor ?? "", recipe.primaryColor);
    const samePrimary = primary === recipe.primaryColor;
    const diff = hslDiff(recipe.primaryColor, primary);

    const retone = (hex: string) => {
      if (samePrimary) return hex;
      const hsl = hexToHsl(parseHex(hex, hex));
      return hslToHex({
        h: (hsl.h + diff.hue + 360) % 360,
        s: clamp01(hsl.s * diff.saturation),
        l: clamp01(hsl.l * diff.lightness),
      });
    };

    const retoneRgba = (color: string) => {
      if (samePrimary) return color;
      const match = color.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/i);
      if (!match) return color;
      const baseHex = `#${[match[1], match[2], match[3]].map((v) => Math.round(Number(v)).toString(16).padStart(2, "0")).join("")}`;
      const ret = retone(baseHex);
      const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(ret.slice(i, i + 2), 16));
      return match[4] === undefined ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${match[4]})`;
    };

    const filter = (baseHex?: string) => {
      if (samePrimary) return "none";
      const base = baseHex ?? recipe.primaryColor;
      const d = hslDiff(base, retone(base));
      return [
        `hue-rotate(${d.hue.toFixed(2)}deg)`,
        `saturate(${Math.max(0, d.saturation).toFixed(3)})`,
        `brightness(${Math.min(2, Math.max(0.2, d.lightness)).toFixed(3)})`,
      ].join(" ");
    };

    const type: PageTypography = {
      heading: headingFont.stack,
      body: bodyFont.stack,
      headingWeight: allowWeight(props.headingWeight ?? "", recipe.headingWeights, recipe.headingWeight),
      bodyWeight: allowWeight(props.bodyWeight ?? "", recipe.bodyWeights, recipe.bodyWeight),
      primary,
      headingSize: clampSize(props.headingSize ?? 0, recipe.headingSize),
      bodySize: clampSize(props.bodySize ?? 0, recipe.bodySize),
      headingLetterSpacing: clampSize(props.headingLetterSpacing ?? 0, recipe.headingLetterSpacing),
      retone,
      retoneRgba,
      filter,
    };

    return {
      css: recipe.css(type),
      fontHref: buildFontHref([headingFont, bodyFont]),
      inlineStyles: recipe.inlineStyles?.(type),
    };
  }, [recipe, props.headingFont, props.bodyFont, props.headingWeight, props.bodyWeight, props.primaryColor, props.headingSize, props.bodySize, props.headingLetterSpacing]);
}

const STYLE_ID = "threeui-page-typography";
const FONT_ID = "threeui-page-typography-fonts";

/** Apply the resolved customization to an iframe's document. */
export function applyPageCustomization(frame: HTMLIFrameElement | null, customization?: LandingPageCustomization) {
  const doc = frame?.contentDocument;
  if (!doc?.head) return;

  const fontLink = doc.getElementById(FONT_ID) as HTMLLinkElement | null;
  if (customization?.fontHref) {
    const link = (fontLink ?? doc.createElement("link")) as HTMLLinkElement;
    link.id = FONT_ID;
    link.rel = "stylesheet";
    if (link.getAttribute("href") !== customization.fontHref) link.href = customization.fontHref;
    if (!fontLink) doc.head.append(link);
  } else {
    fontLink?.remove();
  }

  if (!customization?.css) {
    doc.getElementById(STYLE_ID)?.remove();
    return;
  }

  let style = doc.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = doc.createElement("style");
    style.id = STYLE_ID;
  }
  if (style.textContent !== customization.css) style.textContent = customization.css;
  doc.head.append(style);

  for (const override of customization.inlineStyles ?? []) {
    for (const el of doc.querySelectorAll(override.selector)) {
      for (const [prop, value] of Object.entries(override.styles)) {
        (el as HTMLElement).style.setProperty(prop, value);
      }
    }
  }
}

/** Bridge script injected into srcDoc frames so they can receive customization via postMessage. */
export const PAGE_CUSTOMIZATION_BRIDGE = `<script>
window.addEventListener("message", function (event) {
  var detail = event.data;
  if (!detail || detail.type !== "threeui-page-customization") return;
  var head = document.head;
  if (!head) return;

  var link = document.getElementById("threeui-page-typography-fonts");
  if (detail.fontHref) {
    if (!link) {
      link = document.createElement("link");
      link.id = "threeui-page-typography-fonts";
      link.rel = "stylesheet";
      head.appendChild(link);
    }
    if (link.getAttribute("href") !== detail.fontHref) link.href = detail.fontHref;
  } else if (link) {
    link.remove();
  }

  var style = document.getElementById("threeui-page-typography");
  if (!detail.css) {
    if (style) style.remove();
    return;
  }
  if (!style) {
    style = document.createElement("style");
    style.id = "threeui-page-typography";
  }
  if (style.textContent !== detail.css) style.textContent = detail.css;
  head.appendChild(style);
});
<\/script>`;

/** Send customization to a srcDoc iframe. */
export function postPageCustomization(frame: HTMLIFrameElement | null, customization?: LandingPageCustomization) {
  frame?.contentWindow?.postMessage(
    { type: "threeui-page-customization", ...customization },
    "*"
  );
}