/**
 * Spike Plugins documentation.
 * One entry in `manuals` per plugin. A second entry turns on the hub at `/hub` and the manual switcher.
 * All options are described in `types.ts`; `examples/site.config.ts` shows every one filled in.
 */
import type { SiteConfig } from './types';

export const siteConfig: SiteConfig = {
  site: {
    name: 'Spike Plugins',
    mark: 'SP',
    hubLabel: 'All plugins',
    tagline: 'Documentation for the Unreal Engine plugins by Spike Plugins',
    description:
      'Guides, Blueprint nodes, class reference and release notes for the Unreal Engine plugins published on Fab by Spike Plugins.',
    lang: 'en',
    ogImage: '/media/gameplay-common-ui/cover.jpg',
  },

  engine: {
    name: 'Unreal Engine',
    versions: ['UE 5.7', 'UE 5.8', 'UE 5.9'],
    platforms: ['Win64', 'Mac', 'Linux'],
    marketplaceUrl: 'https://www.fab.com/listings/57409a78-7021-4d09-8b92-9d0fae94e4a5',
    repositoryUrl: 'https://github.com/spikeleez/spike-plugins-docs',
    editDocsBaseUrl: 'https://github.com/spikeleez/spike-plugins-docs/edit/main/src/content/docs',
  },

  theme: {
    defaultMode: 'dark',
    allowToggle: true,
    accent: 'custom',
  },

  motion: {
    level: 'full',
    allowToggle: true,
    scrollWeight: true,
    reveal: true,
    tilt: true,
    float: false,
    pageTransitions: true,
  },

  features: {
    smoothScroll: true,
    particles: true,
    search: true,
    toc: true,
    prevNext: true,
    copyCode: true,
    scrollProgress: true,
    keyboardNav: true,
    devConsole: false,
  },

  manuals: [
    {
      id: 'gameplay-common-ui',
      name: 'Gameplay Common UI',
      tagline:
        'A modular, cross-platform UI framework built on CommonUI: tagged layers, transitions, dialogs, notifications, themes and a complete settings menu.',
      category: 'User Interface',
      version: '2.1',
      status: 'stable',
      engineVersions: ['UE 5.7', 'UE 5.8', 'UE 5.9'],
      entryHref: '/docs/gameplay-common-ui/overview',
      coverImage: '/media/gameplay-common-ui/cover.jpg',
      externalUrl: 'https://www.fab.com/listings/57409a78-7021-4d09-8b92-9d0fae94e4a5',
    },
  ],

  nav: [
    { label: 'Home', href: '/', icon: 'home', shortcut: 'g' },
    { label: 'All plugins', shortLabel: 'Plugins', href: '/hub', icon: 'grid', shortcut: 'h', requires: 'hub' },
    { label: 'Documentation', shortLabel: 'Docs', href: '/docs', icon: 'book', shortcut: 'd' },
    { label: 'Changelog', shortLabel: 'Log', href: '/changelog', icon: 'clock', shortcut: 'c' },
  ],

  // `section` in the frontmatter of a page picks one of these. Empty sections stay hidden.
  sidebarSections: [
    { id: 'getting-started', label: 'Getting started', order: 1 },
    { id: 'core', label: 'Core concepts', order: 2 },
    { id: 'systems', label: 'Systems', order: 3 },
    { id: 'widgets', label: 'Widget library', order: 4 },
    { id: 'settings', label: 'Settings module', order: 5 },
    { id: 'reference', label: 'Reference', order: 6 },
    { id: 'help', label: 'Help', order: 7 },
  ],

  socials: [
    { label: 'Fab', href: 'https://www.fab.com/listings/57409a78-7021-4d09-8b92-9d0fae94e4a5' },
    { label: 'Discord', href: 'https://discord.gg/uwDHqK89ew' },
    { label: 'GitHub', href: 'https://github.com/spikeleez' },
  ],

  footer: {
    note: 'Spike Plugins. Unreal Engine is a trademark of Epic Games, Inc.',
    links: [
      { label: 'All pages', href: '/docs' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
};
