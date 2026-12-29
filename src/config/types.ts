/** Shape of `site.config.ts`. Every option is documented here; editors show it on hover. */

export type ThemeMode = 'dark' | 'light' | 'system';

export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
}

/** Destination in the top bar and in the navigation drawer of small screens. */
export interface NavItem extends LinkItem {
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
  /** Optional Fab / Marketplace / Repo URL */
  externalUrl?: string;
  /** Label of the button to `externalUrl` (default: "Get the plugin") */
  externalLabel?: string;
  /** Page or download of a demo. The banner of the plugin shows a "Try the demo" button for it. */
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
    /** Name of the multi-manual catalog at `/hub` */
    hubLabel: string;
    /** `auto` opens the catalog from the second manual on, `always` from the first */
    hub?: 'auto' | 'always';
    /** Where readers get help. Shown in the top bar and in the page tools of every doc. */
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
  };

  /**
   * Toggle kit capabilities globally without editing component code.
   */
  features: {
    /** Eased wheel scrolling (Lenis). It stretches a little past the top and the end of a page; off with `prefers-reduced-motion` */
    smoothScroll: boolean;
    search: boolean;
    toc: boolean;
    prevNext: boolean;
    copyCode: boolean;
    /** `G` + letter navigation, `/` to search */
    keyboardNav: boolean;
    /** Optional `/dev` maintainer page (static: it stores nothing and asks for no login) */
    devConsole: boolean;
  };

  /** Site-wide banner above the top bar. Draft it visually in `/dev`. */
  announcement?: AnnouncementConfig;

  /**
   * Documentation Manuals (Single-Plugin OR Multi-Plugin Hub).
   * - Keep 1 entry for a focused single-plugin docs site.
   * - Add multiple entries to run a unified studio Documentation Hub with
   *   scoped topics and sidebars, and the `/hub` directory.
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
