/** Shape of `site.config.ts`. Every option is documented here; editors show it on hover. */

import type { IconName } from './icons';

export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentPreset = 'amber' | 'cobalt' | 'emerald' | 'crimson' | 'custom';

export type MotionLevel = 'full' | 'subtle' | 'off';

export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
}

/** Destination in the Command Rail (desktop) and the navigation drawer (mobile). */
export interface NavItem extends LinkItem {
  /** Icon drawn in the rail. Add new ones in `src/config/icons.ts`. */
  icon: IconName;
  /** Short label for the mobile drawer tabs (falls back to `label`) */
  shortLabel?: string;
  /** Single letter pressed after `G` to jump here (e.g. "h" -> `G` then `H`) */
  shortcut?: string;
  /** Path prefix that marks the item as active (defaults to `href`) */
  match?: string;
  /** `hub` hides the item with a single manual, `devConsole` follows the feature flag */
  requires?: 'hub' | 'devConsole';
}

export interface AnnouncementConfig {
  enabled: boolean;
  /** Change the id to show the banner again to readers who dismissed it */
  id: string;
  message: string;
  linkLabel?: string;
  href?: string;
  /** Defaults to the accent of the current page */
  accent?: AccentPreset;
}

export interface SidebarSectionConfig {
  id: string;
  label: string;
  order: number;
}

/** One picture or clip of a plugin, shown in the fullscreen viewer of its card. */
export interface ManualMedia {
  /** Path inside `public/`. `.mp4` and `.webm` files are played as video. */
  src: string;
  alt: string;
  caption?: string;
  /** Still shown before a video starts, and in the film strip */
  poster?: string;
}

/** Colors of a plugin theme, for one mode. Any CSS color works. */
export interface ThemePalette {
  /** Behind everything; the scene fades into it */
  canvas: string;
  /** Panels that float over the scene (sidebar, text, page tools). Keep it at 85% opacity or more */
  panel: string;
  /** Solid surfaces: cards, menus, dialogs */
  surface: string;
  elevated: string;
  inset: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  /** Hairlines are mixed from this color */
  line: string;
  accent: string;
  accentHover: string;
  /** The accent as text: needs 4.5:1 on `surface` */
  accentText: string;
  /** Text on an accent fill */
  accentInk: string;
  /** How much the canvas covers the scene, 0 to 1 */
  veil: number;
}

/** A point in the pixels of the scene image. */
export type ScenePoint = [x: number, y: number];

/** A light of the picture that comes alive: it switches on when the plugin opens, then breathes. */
export type SceneLight =
  | { kind: 'strip'; from: ScenePoint; to: ScenePoint; color: string; width: number }
  | { kind: 'ring'; at: ScenePoint; radius: number; color: string; width: number }
  | { kind: 'glow'; at: ScenePoint; radius: number; color: string };

export interface SceneParticles {
  /** `dust` floats everywhere, `embers` rise from the points in `from` */
  kind: 'dust' | 'embers';
  /** Number on a 1600x900 window */
  count: number;
  colors: string[];
  from?: ScenePoint[];
}

export interface ManualScene {
  /** Wide picture inside `public/`, without text or UI in it */
  image: string;
  /** Size of the picture that the points below are measured in */
  size: [width: number, height: number];
  /** Part of the picture that stays visible on every screen, 0 to 1 */
  focus?: [x: number, y: number];
  lights?: SceneLight[];
  particles?: SceneParticles[];
  /** Brightness of lights and particles while the page is read, 0 to 1 (default 0.5). The arrival is always bright. */
  strength?: number;
  /** How far the scene steps back behind a page of text, 0 to 1 (default 0.55). The first page shows more of it. */
  quiet?: number;
}

/**
 * Look of a plugin. Its pages take these colors, shapes and scene, and opening the plugin turns the
 * site into it. Write one per plugin in `src/config/themes/`.
 */
export interface ManualTheme {
  dark: ThemePalette;
  light: ThemePalette;
  shape: {
    /** Corners of the large panels, in px */
    panel: number;
    /** Corners of cards, code and media, in px */
    card: number;
    /** Buttons, search and menu entries */
    controls: 'pill' | 'soft' | 'sharp';
  };
  /** `caps` sets the title of the first page in capitals */
  titles?: 'caps';
  scene?: ManualScene;
}

export interface ManualProjectConfig {
  /** Unique ID referenced by `manual` in doc frontmatter */
  id: string;
  /** Display name of the plugin, tool, or documentation set */
  name: string;
  /** Short one-line summary shown in the Hub catalog */
  tagline: string;
  /** Category used for Hub filtering (e.g. "Rendering", "World Building", "C++ & Blueprints") */
  category: string;
  /** Current semantic version */
  version: string;
  /** Release maturity indicator */
  status?: 'stable' | 'beta' | 'preview';
  /** Supported engine versions */
  engineVersions: string[];
  /** Page that opens the manual. Defaults to its first page in the sidebar. */
  entryHref?: string;
  /** Optional cover image inside `public/`. Drawn whole at 16:9, never cropped. */
  coverImage?: string;
  /** Captures and clips for the fullscreen viewer, after the cover */
  gallery?: ManualMedia[];
  /** Optional per-manual accent color override */
  accent?: AccentPreset;
  /** Colors, shapes and animated scene of its pages. Wins over `accent`. */
  theme?: ManualTheme;
  /** Optional Fab / Marketplace / Repo URL */
  externalUrl?: string;
  /** Label of the button to `externalUrl` (default: "Get the plugin") */
  externalLabel?: string;
  /** Page or download of a demo. The home page shows a "Try the demo" button for it. */
  demoHref?: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface SiteConfig {
  site: {
    /** Display name of your studio, plugin, or documentation hub */
    name: string;
    /** 1–3 characters drawn in the brand mark when no `logoSrc` is set */
    mark: string;
    /** Version shown next to the breadcrumb (e.g. "v2.0") */
    badge?: string;
    /** Name of the multi-manual catalog at `/hub` */
    hubLabel: string;
    /** `auto` opens the catalog from the second manual on, `always` from the first */
    hub?: 'auto' | 'always';
    /** Where readers get help. Shown in the page tools of every doc and on the home page. */
    support?: LinkItem;
    /** Concise tagline for meta tags and hero defaults */
    tagline: string;
    /** Default SEO description */
    description: string;
    /** BCP 47 language tag (e.g. "en", "pt-BR") */
    lang: string;
    /** Optional path inside `public/` to a custom logo image */
    logoSrc?: string;
    /** Optional path inside `public/` for Open Graph social previews */
    ogImage?: string;
  };

  engine: {
    /** Target engine or ecosystem (e.g. "Unreal Engine", "Unity", "Godot") */
    name: string;
    /** Supported engine versions displayed in compatibility components */
    versions: string[];
    /** Supported platforms */
    platforms: string[];
    /** Optional link to Fab / Unreal Marketplace / Asset Store */
    marketplaceUrl?: string;
    /**
     * Optional GitHub repository URL for source / issues. PUBLIC: it adds "Report an issue"
     * and "GitHub releases" links for every reader. Leave it out to keep the repository out of the site.
     */
    repositoryUrl?: string;
    /**
     * Optional base URL for "Edit this page on GitHub" links in docs. PUBLIC: every reader
     * sees the button. Leave it out unless you want contributions from readers.
     * Example: "https://github.com/your-user/your-repo/edit/main/src/content/docs"
     */
    editDocsBaseUrl?: string;
  };

  theme: {
    defaultMode: ThemeMode;
    allowToggle: boolean;
    /** Built-in accent palette defined in `src/styles/tokens.css` */
    accent: AccentPreset;
  };

  /**
   * Spatial motion: how alive the site feels. Every part works on its own, and
   * `prefers-reduced-motion` always wins. Fine-tune weights in `src/config/motion.ts`.
   */
  motion: {
    /** Starting level: `subtle` shortens every movement, `off` ships a still site */
    level: MotionLevel;
    /** Let readers pick their own level in the Appearance panel */
    allowToggle: boolean;
    /** Scrolling pushes elements up and down, each with its own weight */
    scrollWeight: boolean;
    /** Content below the fold rises into place when first seen */
    reveal: boolean;
    /** Cards turn towards the pointer in 3D */
    tilt: boolean;
    /** Elements marked with `data-float` hover while idle (`full` level only) */
    float: boolean;
    /** Animated navigation between pages, theme switch and hub filter */
    pageTransitions: boolean;
  };

  /**
   * Toggle kit capabilities globally without editing component code.
   * Every animation & particle feature also respects `prefers-reduced-motion`.
   */
  features: {
    smoothScroll: boolean;
    particles: boolean;
    search: boolean;
    toc: boolean;
    prevNext: boolean;
    copyCode: boolean;
    scrollProgress: boolean;
    /** `G` + letter navigation, `/` to search */
    keyboardNav: boolean;
    /** Optional `/dev` maintainer page (static: it stores nothing and asks for no login) */
    devConsole: boolean;
  };

  /** Site-wide banner above the workspace bar. Draft it visually in `/dev`. */
  announcement?: AnnouncementConfig;

  /**
   * Documentation Manuals (Single-Plugin OR Multi-Plugin Hub).
   * - Keep 1 entry for a focused single-plugin docs site.
   * - Add multiple entries to run a unified studio Documentation Hub with
   *   scoped sidebars, per-manual accent colors, and the `/hub` directory.
   */
  manuals: ManualProjectConfig[];

  nav: NavItem[];
  sidebarSections: SidebarSectionConfig[];
  socials: SocialLink[];
  footer: {
    note: string;
    links: LinkItem[];
  };
}
