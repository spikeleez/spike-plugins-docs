/**
 * Spike Plugins documentation.
 * One entry in `manuals` per plugin: it appears in the lists and in the switcher of the docs, the newest
 * release first on the home page.
 * All options are described in `types.ts`; `examples/site.config.ts` shows every one filled in.
 */
import type { SiteConfig } from './types';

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
  },

  features: {
    smoothScroll: true,
    search: true,
    toc: true,
    prevNext: true,
    copyCode: true,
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
      gallery: [
        {
          src: '/media/gameplay-common-ui/showcase.mp4',
          poster: '/media/gameplay-common-ui/showcase.jpg',
          alt: 'The example content running in the editor',
          caption: 'A complete set of widgets and screens, ready to copy into your project.',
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
          src: '/media/gameplay-common-ui/settings-sidebar.jpg',
          alt: 'Settings menu with the pages in a column on the left',
          caption: 'Six example layouts share one catalog of settings. This one is Sidebar.',
        },
        {
          src: '/media/gameplay-common-ui/settings-quick-settings.jpg',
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
    {
      id: 'tween-motion',
      name: 'Tween Motion',
      tagline:
        'Motion for any UMG widget: states, springs, keyframes and 116 ready motions, edited in one window with a live preview.',
      category: 'User Interface',
      version: '1.0',
      status: 'stable',
      engineVersions: ['UE 5.9'],
      entryHref: '/docs/tween-motion/overview',
      coverImage: '/media/tween-motion/cover.jpg',
      gallery: [
        {
          src: '/media/tween-motion/showcase.mp4',
          poster: '/media/tween-motion/showcase.jpg',
          alt: 'The examples of the plugin running in the editor',
          caption: 'Buttons, cards, texts, menus and whole screens. All of it comes with the plugin.',
        },
        {
          src: '/media/tween-motion/window.jpg',
          alt: 'The motion window with states, stage, timeline and curves',
          caption: 'One window: which state, which part, how it looks and when it happens.',
        },
        {
          src: '/media/tween-motion/buttons.mp4',
          poster: '/media/tween-motion/buttons.jpg',
          alt: 'Buttons that answer to the mouse',
          caption: 'Buttons: shine, ripple, outline, magnetic and more, without a texture.',
        },
        {
          src: '/media/tween-motion/cards.mp4',
          poster: '/media/tween-motion/cards.jpg',
          alt: 'Cards that lean to the mouse and show their details',
          caption: 'Cards that lift, lean to the mouse and show details.',
        },
        {
          src: '/media/tween-motion/hud.mp4',
          poster: '/media/tween-motion/hud.jpg',
          alt: 'A HUD with health, ammunition and score',
          caption: 'A HUD: the game gives numbers, the motions do the rest.',
        },
        {
          src: '/media/tween-motion/inventory.mp4',
          poster: '/media/tween-motion/inventory.jpg',
          alt: 'An inventory that is sorted',
          caption: 'Lists: the items slide to their new place.',
        },
        {
          src: '/media/tween-motion/title-screen.mp4',
          poster: '/media/tween-motion/title-screen.jpg',
          alt: 'A title screen that opens',
          caption: 'Whole screens on one clock.',
        },
        {
          src: '/media/tween-motion/library.jpg',
          alt: 'The library of motions',
          caption: 'The library, with a live picture of each motion on your own widget.',
        },
      ],
      externalUrl: 'https://spikeleez.github.io/spike-plugins-docs/go/tween-motion/',
      externalLabel: 'Get it on Fab',
      demoHref: '/docs/tween-motion/demo',
    },
    {
      id: 'narrative-graph',
      name: 'Narrative Graph',
      tagline:
        'A graph made for story: quests, secrets, choices and scenes, for one or many players. The game always knows. The player, only when you want.',
      category: 'Gameplay',
      version: '1.0',
      status: 'stable',
      engineVersions: ['UE 5.8', 'UE 5.9'],
      entryHref: '/docs/narrative-graph/overview',
      coverImage: '/media/narrative-graph/cover.jpg',
      gallery: [
        {
          src: '/media/narrative-graph/editor-window.jpg',
          alt: 'The Narrative Graph editor, with the Toolbox, the graph and the Details',
          caption: 'The whole story in one graph, from Start to Outcome.',
        },
        {
          src: '/media/narrative-graph/beat-layers.jpg',
          alt: 'A Beat with its Conditions and its lists of Tasks',
          caption: 'A Beat is one moment: what has to be true, what the player does and what happens around it.',
        },
        {
          src: '/media/narrative-graph/component-details.jpg',
          alt: 'An actor with a Narrative Component, in the level editor',
          caption: 'One component connects any actor: 6 triggers and 9 reactions, without code.',
        },
        {
          src: '/media/narrative-graph/sequence-sequencer.jpg',
          alt: 'A cutscene in the Sequencer',
          caption: 'Your own Level Sequences, with skipping and events from Marked Frames.',
        },
        {
          src: '/media/narrative-graph/database-list.jpg',
          alt: 'A Narrative Database as a List',
          caption: 'Every narrative of the game in one list, with what opens each one.',
        },
        {
          src: '/media/narrative-graph/database-map.jpg',
          alt: 'A Narrative Database as a Map',
          caption: 'The same database as a Map, with wires from one narrative to the next.',
        },
        {
          src: '/media/narrative-graph/play-debug.jpg',
          alt: 'A graph during Play, with the running nodes in green',
          caption: 'During Play, the graph shows where the story is and what it waits for.',
        },
        {
          src: '/media/narrative-graph/references-window.jpg',
          alt: 'The Narrative References window',
          caption: 'Who starts, tells or reacts to a story in the level.',
        },
      ],
      // `externalUrl` comes when the page on Fab is public
    },
  ],

  nav: [
    { label: 'Plugins', href: '/hub', shortcut: 'h', requires: 'hub' },
    { label: 'Documentation', href: '/docs', shortcut: 'd' },
    { label: 'Changelog', href: '/changelog', shortcut: 'c' },
  ],

  // `section` in the frontmatter of a page picks one of these. Empty sections stay hidden.
  sidebarSections: [
    { id: 'getting-started', label: 'Getting started', order: 1 },
    { id: 'core', label: 'Core concepts', order: 2 },
    { id: 'systems', label: 'Systems', order: 3 },
    { id: 'widgets', label: 'Widget library', order: 4 },
    { id: 'settings', label: 'Settings module', order: 5 },
    { id: 'guides', label: 'Extend it', order: 6 },
    { id: 'reference', label: 'Reference', order: 7 },
    { id: 'help', label: 'Help', order: 8 },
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
