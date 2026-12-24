/**
 * Spike Plugins documentation.
 * One entry in `manuals` per plugin: it appears in the list, in the switcher of the docs and, ordered by
 * the date of its newest release note, in the carousel of the home page.
 * All options are described in `types.ts`; `examples/site.config.ts` shows every one filled in.
 */
import type { SiteConfig } from './types';
import { gameplayCommonUI } from './themes/gameplay-common-ui.ts';

export const siteConfig: SiteConfig = {
  site: {
    name: 'Spike Plugins',
    mark: 'SP',
    hubLabel: 'All plugins',
    hub: 'always',
    support: { label: 'Get help on Discord', href: 'https://discord.gg/uwDHqK89ew', external: true },
    tagline: 'Documentation for our Unreal Engine plugins',
    description:
      'Guides, Blueprint nodes, class reference and release notes for the Unreal Engine plugins published on Fab by Spike Plugins.',
    lang: 'en',
    ogImage: '/media/gameplay-common-ui/cover.jpg',
  },

  engine: {
    name: 'Unreal Engine',
    versions: ['UE 5.7', 'UE 5.8', 'UE 5.9'],
    platforms: ['Win64', 'Mac', 'Linux'],
    // `repositoryUrl` and `editDocsBaseUrl` stay out on purpose: they would show the repository to every reader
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
        'A modular, cross-platform UI framework built on CommonUI: tagged layers, transitions, dialogs, notifications, themes and a settings menu you extend with data.',
      category: 'User Interface',
      version: '3.0',
      status: 'stable',
      engineVersions: ['UE 5.7', 'UE 5.8', 'UE 5.9'],
      entryHref: '/docs/gameplay-common-ui/overview',
      coverImage: '/media/gameplay-common-ui/cover.jpg',
      theme: gameplayCommonUI,
      gallery: [
        {
          src: '/media/gameplay-common-ui/showcase.mp4',
          poster: '/media/gameplay-common-ui/showcase.jpg',
          alt: 'The Vibrant and Minimalist sets running in the editor',
          caption: 'Two complete example sets, Vibrant and Minimalist, ready to copy into your project.',
        },
        {
          src: '/media/gameplay-common-ui/transitions.mp4',
          poster: '/media/gameplay-common-ui/transitions.jpg',
          alt: 'A widget that enters and leaves with fade, slide and scale',
          caption: 'Transitions: fade, slide, scale, combined or your own.',
        },
        {
          src: '/media/gameplay-common-ui/notifications.mp4',
          poster: '/media/gameplay-common-ui/notifications.jpg',
          alt: 'Notifications with progress and key-bound actions',
          caption: 'Notifications: channels, priority, progress and actions bound to keys.',
        },
        {
          src: '/media/gameplay-common-ui/settings-top-tabs.jpg',
          alt: 'Settings menu with the pages as tabs at the top',
          caption: 'Settings menu: video, audio, gameplay, controls and accessibility.',
        },
        {
          src: '/media/gameplay-common-ui/settings-sidebar-vibrant.jpg',
          alt: 'Settings menu with the pages in a column on the left',
          caption: 'Six example layouts share one catalog of settings. This one is Sidebar.',
        },
        {
          src: '/media/gameplay-common-ui/settings-quick-settings-vibrant.jpg',
          alt: 'A small panel with six settings over the game',
          caption: 'Quick Settings, for the pause menu.',
        },
        {
          src: '/media/gameplay-common-ui/radial-menu.mp4',
          poster: '/media/gameplay-common-ui/radial-menu.jpg',
          alt: 'Radial menu following the mouse',
          caption: 'Radial menu, for mouse and gamepad.',
        },
        {
          src: '/media/gameplay-common-ui/dialog-confirm.jpg',
          alt: 'Confirmation dialog over a dimmed menu',
          caption: 'Dialogs: confirm, warn and ask for text with one node.',
        },
      ],
      externalUrl: 'https://www.fab.com/listings/57409a78-7021-4d09-8b92-9d0fae94e4a5',
      externalLabel: 'Get it on Fab',
      demoHref: '/docs/gameplay-common-ui/demo',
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
    { label: 'Discord', href: 'https://discord.gg/uwDHqK89ew' },
  ],

  footer: {
    note: 'Spike Plugins. Unreal Engine is a trademark of Epic Games, Inc.',
    links: [
      { label: 'All plugins', href: '/hub' },
      { label: 'All pages', href: '/docs' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
};
