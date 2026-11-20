export type ThemeCategory = "default" | "event" | "non-event";

export interface ThemeCssVariables {
  "--background": string;
  "--foreground": string;
  "--card": string;
  "--card-foreground": string;
  "--popover": string;
  "--popover-foreground": string;
  "--primary": string;
  "--primary-foreground": string;
  "--secondary": string;
  "--secondary-foreground": string;
  "--muted": string;
  "--muted-foreground": string;
  "--accent": string;
  "--accent-foreground": string;
  "--destructive": string;
  "--destructive-foreground": string;
  "--border": string;
  "--input": string;
  "--ring": string;
  "--brand-green": string;
  "--brand-green-foreground": string;
  "--modal-footer": string;
  "--status-success": string;
  "--status-success-foreground": string;
  "--status-warning": string;
  "--status-warning-foreground": string;
  "--status-info": string;
  "--status-info-foreground": string;
}

export interface ThemeImages {
  /** Primary hero / preview banner image inside `/public/themes/<id>/`. */
  hero: string;
  /** Subtle repeatable SVG background pattern inside `/public/themes/<id>/`. */
  pattern: string;
  /** Lightweight decorative SVG header/overlay inside `/public/themes/<id>/`. */
  decoration: string;
  /** Optional seamless hanging festive bunting SVG inside `/public/themes/<id>/`. */
  bunting?: string;
  /** Attribution / asset origin note (verified no-people). */
  sourceNote: string;
}

export interface ThemeEventBanner {
  tag: string;
  message: string;
}

export interface ThemeConfig {
  id: string;
  name: string;
  category: ThemeCategory;
  description: string;
  usageNote: string;
  eventBanner?: ThemeEventBanner;
  colors: ThemeCssVariables;
  images: ThemeImages;
}

export const DEFAULT_THEME_ID = "default";

/**
 * Extensible storefront theme registry.
 * Add new themes by appending a `ThemeConfig` entry (IDs must match `/^[a-zA-Z0-9_-]+$/`).
 */
export const THEME_LIST: readonly ThemeConfig[] = [
  {
    id: "default",
    name: "Default (Fresh Organic)",
    category: "default",
    description:
      "Clean, neutral green-and-white storefront palette suitable for year-round grocery shopping.",
    usageNote:
      "Recommended out-of-the-box default when no seasonal event or sale campaign is active.",
    colors: {
      "--background": "#ffffff",
      "--foreground": "#0f172a",
      "--card": "#ffffff",
      "--card-foreground": "#0f172a",
      "--popover": "#ffffff",
      "--popover-foreground": "#0f172a",
      "--primary": "#15803d",
      "--primary-foreground": "#ffffff",
      "--secondary": "#f1f5f9",
      "--secondary-foreground": "#0f172a",
      "--muted": "#f1f5f9",
      "--muted-foreground": "#64748b",
      "--accent": "#f1f5f9",
      "--accent-foreground": "#0f172a",
      "--destructive": "#dc2626",
      "--destructive-foreground": "#ffffff",
      "--border": "#e2e8f0",
      "--input": "#cbd5e1",
      "--ring": "#15803d",
      "--brand-green": "#16a34a",
      "--brand-green-foreground": "#ffffff",
      "--modal-footer": "#f8fafc",
      "--status-success": "#dcfce7",
      "--status-success-foreground": "#166534",
      "--status-warning": "#fef3c7",
      "--status-warning-foreground": "#92400e",
      "--status-info": "#dbeafe",
      "--status-info-foreground": "#1e40af",
    },
    images: {
      hero: "/themes/default/hero.jpg",
      pattern: "/themes/default/pattern.svg",
      decoration: "/themes/default/decoration.svg",
      sourceNote:
        "Unsplash photo (kcvRHtAyuig, 65KB, zero people) + custom botanical SVG pattern",
    },
  },
  {
    id: "ramadan",
    name: "Ramadan",
    category: "event",
    description:
      "Deep emerald green and warm gold tones accented with crescent, lanterns, stars, and mosque silhouettes.",
    usageNote: "Storefront hero, page backdrop pattern, and admin preview during Ramadan.",
    eventBanner: {
      tag: "Ramadan Mubarak",
      message: "Blessed Ramadan — Fresh dates, Iftar & Suhoor groceries delivered daily.",
    },
    colors: {
      "--background": "#f7f3e3",
      "--foreground": "#062c22",
      "--card": "#ffffff",
      "--card-foreground": "#062c22",
      "--popover": "#ffffff",
      "--popover-foreground": "#062c22",
      "--primary": "#065f46",
      "--primary-foreground": "#fefce8",
      "--secondary": "#fef3c7",
      "--secondary-foreground": "#78350f",
      "--muted": "#efe9d2",
      "--muted-foreground": "#4b5e54",
      "--accent": "#fde68a",
      "--accent-foreground": "#78350f",
      "--destructive": "#dc2626",
      "--destructive-foreground": "#ffffff",
      "--border": "#e2d8b7",
      "--input": "#d0c39a",
      "--ring": "#b45309",
      "--brand-green": "#b45309",
      "--brand-green-foreground": "#fffbeb",
      "--modal-footer": "#f4eedb",
      "--status-success": "#d1fae5",
      "--status-success-foreground": "#065f46",
      "--status-warning": "#fef3c7",
      "--status-warning-foreground": "#92400e",
      "--status-info": "#e0f2fe",
      "--status-info-foreground": "#075985",
    },
    images: {
      hero: "/themes/ramadan/hero.jpg",
      pattern: "/themes/ramadan/pattern.svg",
      decoration: "/themes/ramadan/decoration.svg",
      bunting: "/themes/ramadan/bunting.svg",
      sourceNote:
        "Unsplash mosque & star trails (TM4522xcNRs, 133KB, zero people) + custom crescent/lantern SVGs",
    },
  },
  {
    id: "pakistan-day",
    name: "Pakistan Day",
    category: "event",
    description:
      "Flag-inspired deep Pakistan green and crisp white palette with subtle crescent and five-point star motifs.",
    usageNote: "Use on 23rd March & 14th August national celebrations across storefront and headers.",
    eventBanner: {
      tag: "Pakistan Day",
      message: "Happy Pakistan Day — Celebrating 23rd March & 14th August with fresh local staples.",
    },
    colors: {
      "--background": "#f1faf4",
      "--foreground": "#052e16",
      "--card": "#ffffff",
      "--card-foreground": "#052e16",
      "--popover": "#ffffff",
      "--popover-foreground": "#052e16",
      "--primary": "#01411c",
      "--primary-foreground": "#ffffff",
      "--secondary": "#ecfdf5",
      "--secondary-foreground": "#01411c",
      "--muted": "#f0fdf4",
      "--muted-foreground": "#3f624c",
      "--accent": "#dcfce7",
      "--accent-foreground": "#01411c",
      "--destructive": "#dc2626",
      "--destructive-foreground": "#ffffff",
      "--border": "#cde7d6",
      "--input": "#a7d7b8",
      "--ring": "#01411c",
      "--brand-green": "#015a27",
      "--brand-green-foreground": "#ffffff",
      "--modal-footer": "#f4fbf6",
      "--status-success": "#dcfce7",
      "--status-success-foreground": "#166534",
      "--status-warning": "#fef3c7",
      "--status-warning-foreground": "#92400e",
      "--status-info": "#dbeafe",
      "--status-info-foreground": "#1e40af",
    },
    images: {
      hero: "/themes/pakistan-day/decoration.svg",
      pattern: "/themes/pakistan-day/pattern.svg",
      decoration: "/themes/pakistan-day/decoration.svg",
      bunting: "/themes/pakistan-day/bunting.svg",
      sourceNote: "Custom flag-inspired crescent & star geometric SVGs (no people)",
    },
  },
  {
    id: "winter",
    name: "Winter",
    category: "event",
    description:
      "Cool icy blues, frost-tinted surfaces, and crisp snowflake patterns for winter campaigns.",
    usageNote: "Seasonal winter backdrop, frost pattern overlay, and cold-weather grocery promos.",
    eventBanner: {
      tag: "Winter Season",
      message: "Warm Winter Essentials — Hot drinks, soups & seasonal produce.",
    },
    colors: {
      "--background": "#eff6ff",
      "--foreground": "#0c2d48",
      "--card": "#ffffff",
      "--card-foreground": "#0c2d48",
      "--popover": "#ffffff",
      "--popover-foreground": "#0c2d48",
      "--primary": "#0369a1",
      "--primary-foreground": "#ffffff",
      "--secondary": "#e0f2fe",
      "--secondary-foreground": "#075985",
      "--muted": "#eff6ff",
      "--muted-foreground": "#476985",
      "--accent": "#bae6fd",
      "--accent-foreground": "#0c4a6e",
      "--destructive": "#dc2626",
      "--destructive-foreground": "#ffffff",
      "--border": "#d1e6f7",
      "--input": "#b4d5f0",
      "--ring": "#0284c7",
      "--brand-green": "#0284c7",
      "--brand-green-foreground": "#ffffff",
      "--modal-footer": "#f0f8ff",
      "--status-success": "#dcfce7",
      "--status-success-foreground": "#166534",
      "--status-warning": "#fef3c7",
      "--status-warning-foreground": "#92400e",
      "--status-info": "#e0f2fe",
      "--status-info-foreground": "#0369a1",
    },
    images: {
      hero: "/themes/winter/hero.jpg",
      pattern: "/themes/winter/pattern.svg",
      decoration: "/themes/winter/decoration.svg",
      bunting: "/themes/winter/bunting.svg",
      sourceNote:
        "Unsplash snowy pine forest (OBOgT2CIhQM, 286KB, zero people) + custom snowflake SVGs",
    },
  },
  {
    id: "summer",
    name: "Summer",
    category: "event",
    description:
      "Bright warm orange and sunny amber accents paired with fresh tropical leaf motifs.",
    usageNote: "Summer fresh produce, beverages, and seasonal sunny storefront styling.",
    eventBanner: {
      tag: "Summer Fresh",
      message: "Sunny Summer Picks — Chilled drinks, fresh fruits & seasonal treats.",
    },
    colors: {
      "--background": "#fff7ed",
      "--foreground": "#2c1810",
      "--card": "#ffffff",
      "--card-foreground": "#2c1810",
      "--popover": "#ffffff",
      "--popover-foreground": "#2c1810",
      "--primary": "#ea580c",
      "--primary-foreground": "#ffffff",
      "--secondary": "#fef3c7",
      "--secondary-foreground": "#9a3412",
      "--muted": "#ffedd5",
      "--muted-foreground": "#7c523c",
      "--accent": "#fed7aa",
      "--accent-foreground": "#7c2d12",
      "--destructive": "#dc2626",
      "--destructive-foreground": "#ffffff",
      "--border": "#f4dec4",
      "--input": "#ebc8a0",
      "--ring": "#f97316",
      "--brand-green": "#ea580c",
      "--brand-green-foreground": "#ffffff",
      "--modal-footer": "#fff8ee",
      "--status-success": "#dcfce7",
      "--status-success-foreground": "#166534",
      "--status-warning": "#fef3c7",
      "--status-warning-foreground": "#92400e",
      "--status-info": "#dbeafe",
      "--status-info-foreground": "#1e40af",
    },
    images: {
      hero: "/themes/summer/hero.jpg",
      pattern: "/themes/summer/pattern.svg",
      decoration: "/themes/summer/decoration.svg",
      bunting: "/themes/summer/bunting.svg",
      sourceNote:
        "Unsplash sunlit orange tree (9zqZeZ6EIag, 284KB, zero people) + custom sun/leaf SVGs",
    },
  },
  {
    id: "christmas",
    name: "Christmas",
    category: "event",
    description:
      "Festive evergreen, crimson red, and snowy white palette with pine tree, snowflakes, and ornaments.",
    usageNote: "Holiday gifting, winter feast essentials, and festive storefront banners.",
    eventBanner: {
      tag: "Merry Christmas",
      message: "Festive Christmas Feast — Seasonal treats, roasts & holiday groceries.",
    },
    colors: {
      "--background": "#fdf6f6",
      "--foreground": "#14291c",
      "--card": "#ffffff",
      "--card-foreground": "#14291c",
      "--popover": "#ffffff",
      "--popover-foreground": "#14291c",
      "--primary": "#b91c1c",
      "--primary-foreground": "#ffffff",
      "--secondary": "#dcfce7",
      "--secondary-foreground": "#14532d",
      "--muted": "#f7ebeb",
      "--muted-foreground": "#4d6456",
      "--accent": "#fee2e2",
      "--accent-foreground": "#991b1b",
      "--destructive": "#991b1b",
      "--destructive-foreground": "#ffffff",
      "--border": "#ead6d6",
      "--input": "#d6b8b8",
      "--ring": "#b91c1c",
      "--brand-green": "#b91c1c",
      "--brand-green-foreground": "#ffffff",
      "--modal-footer": "#f6faf7",
      "--status-success": "#dcfce7",
      "--status-success-foreground": "#166534",
      "--status-warning": "#fef3c7",
      "--status-warning-foreground": "#92400e",
      "--status-info": "#dbeafe",
      "--status-info-foreground": "#1e40af",
    },
    images: {
      hero: "/themes/christmas/hero.jpg",
      pattern: "/themes/christmas/pattern.svg",
      decoration: "/themes/christmas/decoration.svg",
      bunting: "/themes/christmas/bunting.svg",
      sourceNote:
        "Unsplash pine ornaments (bSeEaS91_ak, 140KB, zero people) + custom tree/snowflake SVGs",
    },
  },
  {
    id: "qurbani-eid",
    name: "Qurbani Eid",
    category: "event",
    description:
      "Refined forest green and antique gold with Islamic geometric arabesque patterns and respectful minimalist silhouette.",
    usageNote: "Eid-ul-Adha storefront greeting and festive grocery category highlights.",
    eventBanner: {
      tag: "Eid Mubarak",
      message: "Eid-ul-Adha Specials — Fresh spices, pantry staples & family feast essentials.",
    },
    colors: {
      "--background": "#f6f2df",
      "--foreground": "#102a20",
      "--card": "#ffffff",
      "--card-foreground": "#102a20",
      "--popover": "#ffffff",
      "--popover-foreground": "#102a20",
      "--primary": "#14532d",
      "--primary-foreground": "#fefce8",
      "--secondary": "#fef3c7",
      "--secondary-foreground": "#78350f",
      "--muted": "#f1efe2",
      "--muted-foreground": "#4c6256",
      "--accent": "#fde68a",
      "--accent-foreground": "#713f12",
      "--destructive": "#dc2626",
      "--destructive-foreground": "#ffffff",
      "--border": "#e1dcc4",
      "--input": "#cdc4a2",
      "--ring": "#a16207",
      "--brand-green": "#15803d",
      "--brand-green-foreground": "#ffffff",
      "--modal-footer": "#f6f3e7",
      "--status-success": "#dcfce7",
      "--status-success-foreground": "#166534",
      "--status-warning": "#fef3c7",
      "--status-warning-foreground": "#92400e",
      "--status-info": "#dbeafe",
      "--status-info-foreground": "#1e40af",
    },
    images: {
      hero: "/themes/qurbani-eid/hero.jpg",
      pattern: "/themes/qurbani-eid/pattern.svg",
      decoration: "/themes/qurbani-eid/decoration.svg",
      bunting: "/themes/qurbani-eid/bunting.svg",
      sourceNote:
        "Unsplash Islamic geometric dome pattern (CNVvDjVDiVI, 456KB, zero people) + custom geometric & minimalist silhouette SVGs",
    },
  },
  {
    id: "discount-sale",
    name: "Discount / Sale",
    category: "non-event",
    description:
      "High-energy crimson red and bright yellow accents with price tags, % badges, sparkles, and confetti.",
    usageNote: "Activate during flash sales, clearance events, and storewide discount campaigns.",
    eventBanner: {
      tag: "Flash Sale",
      message: "Storewide Savings — Limited-time discounts on everyday groceries.",
    },
    colors: {
      "--background": "#fffbeb",
      "--foreground": "#1f1215",
      "--card": "#ffffff",
      "--card-foreground": "#1f1215",
      "--popover": "#ffffff",
      "--popover-foreground": "#1f1215",
      "--primary": "#dc2626",
      "--primary-foreground": "#ffffff",
      "--secondary": "#fef08a",
      "--secondary-foreground": "#713f12",
      "--muted": "#fef2f2",
      "--muted-foreground": "#7f4448",
      "--accent": "#fde047",
      "--accent-foreground": "#713f12",
      "--destructive": "#991b1b",
      "--destructive-foreground": "#ffffff",
      "--border": "#f5d0d0",
      "--input": "#eba9a9",
      "--ring": "#dc2626",
      "--brand-green": "#dc2626",
      "--brand-green-foreground": "#ffffff",
      "--modal-footer": "#fff5f5",
      "--status-success": "#dcfce7",
      "--status-success-foreground": "#166534",
      "--status-warning": "#fef08a",
      "--status-warning-foreground": "#854d0e",
      "--status-info": "#dbeafe",
      "--status-info-foreground": "#1e40af",
    },
    images: {
      hero: "/themes/discount-sale/decoration.svg",
      pattern: "/themes/discount-sale/pattern.svg",
      decoration: "/themes/discount-sale/decoration.svg",
      bunting: "/themes/discount-sale/bunting.svg",
      sourceNote: "Custom SALE badge, price tags, sparkles & confetti SVGs (icons only, no people)",
    },
  },
  {
    id: "modern-indigo",
    name: "Modern Indigo",
    category: "non-event",
    description:
      "Clean, contemporary indigo-and-slate palette offering a crisp non-seasonal visual alternative.",
    usageNote: "General-purpose modern look when variety is desired outside holidays or sales.",
    eventBanner: {
      tag: "Modern Edition",
      message: "Crisp contemporary styling — Same fresh groceries & fast delivery.",
    },
    colors: {
      "--background": "#eef2ff",
      "--foreground": "#0f172a",
      "--card": "#ffffff",
      "--card-foreground": "#0f172a",
      "--popover": "#ffffff",
      "--popover-foreground": "#0f172a",
      "--primary": "#4f46e5",
      "--primary-foreground": "#ffffff",
      "--secondary": "#e0e7ff",
      "--secondary-foreground": "#312e81",
      "--muted": "#f1f5f9",
      "--muted-foreground": "#475569",
      "--accent": "#eef2ff",
      "--accent-foreground": "#3730a3",
      "--destructive": "#dc2626",
      "--destructive-foreground": "#ffffff",
      "--border": "#e2e8f0",
      "--input": "#cbd5e1",
      "--ring": "#4f46e5",
      "--brand-green": "#4f46e5",
      "--brand-green-foreground": "#ffffff",
      "--modal-footer": "#f1f5f9",
      "--status-success": "#dcfce7",
      "--status-success-foreground": "#166534",
      "--status-warning": "#fef3c7",
      "--status-warning-foreground": "#92400e",
      "--status-info": "#e0e7ff",
      "--status-info-foreground": "#3730a3",
    },
    images: {
      hero: "/themes/modern-indigo/decoration.svg",
      pattern: "/themes/modern-indigo/pattern.svg",
      decoration: "/themes/modern-indigo/decoration.svg",
      sourceNote: "Custom geometric grid & abstract gradient SVGs (no people)",
    },
  },
  {
    id: "dark",
    name: "Dark Mode",
    category: "non-event",
    description:
      "Low-glare charcoal surfaces with crisp light typography and accessible emerald accents.",
    usageNote: "Night-friendly dark theme with WCAG-accessible text and button contrast.",
    colors: {
      "--background": "#09090b",
      "--foreground": "#fafafa",
      "--card": "#111113",
      "--card-foreground": "#fafafa",
      "--popover": "#111113",
      "--popover-foreground": "#fafafa",
      "--primary": "#22c55e",
      "--primary-foreground": "#052e16",
      "--secondary": "#27272a",
      "--secondary-foreground": "#fafafa",
      "--muted": "#27272a",
      "--muted-foreground": "#a1a1aa",
      "--accent": "#27272a",
      "--accent-foreground": "#fafafa",
      "--destructive": "#ef4444",
      "--destructive-foreground": "#ffffff",
      "--border": "#27272a",
      "--input": "#3f3f46",
      "--ring": "#22c55e",
      "--brand-green": "#22c55e",
      "--brand-green-foreground": "#052e16",
      "--modal-footer": "#18181b",
      "--status-success": "#14532d",
      "--status-success-foreground": "#bbf7d0",
      "--status-warning": "#451a03",
      "--status-warning-foreground": "#fde68a",
      "--status-info": "#1e3a8a",
      "--status-info-foreground": "#bfdbfe",
    },
    images: {
      hero: "/themes/dark/decoration.svg",
      pattern: "/themes/dark/pattern.svg",
      decoration: "/themes/dark/decoration.svg",
      sourceNote: "Custom dark minimal dot-grid & crescent accent SVGs (no people)",
    },
  },
] as const;

export const THEMES_BY_ID: Record<string, ThemeConfig> = Object.fromEntries(
  THEME_LIST.map((theme) => [theme.id, theme]),
);

/** Resolves a theme config by ID, falling back safely to `default`. */
export function getThemeConfig(themeId?: string | null): ThemeConfig {
  if (themeId && THEMES_BY_ID[themeId]) {
    return THEMES_BY_ID[themeId];
  }
  return THEMES_BY_ID[DEFAULT_THEME_ID];
}
