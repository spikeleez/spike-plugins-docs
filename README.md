# Spike Plugins docs

Documentation of the Unreal Engine plugins published on Fab by Spike Plugins.

**Site:** https://spikeleez.github.io/spike-plugins-docs/

| Plugin | Manual | Version | Engines |
| --- | --- | --- | --- |
| Gameplay Common UI | [Open](https://spikeleez.github.io/spike-plugins-docs/docs/gameplay-common-ui/overview) | 3.0 | 5.7, 5.8, 5.9 |
| Tween Motion | [Open](https://spikeleez.github.io/spike-plugins-docs/docs/tween-motion/overview) | 1.0 | 5.9 |

Questions and bug reports: [Discord](https://discord.gg/uwDHqK89ew) or the issues of this repository.

## Work on the site

Needs Node.js 22.23 or newer.

```bash
npm install
npm run dev      # http://localhost:4321
npm run verify   # page checks, type check and build
```

Every push to `main` publishes the site through GitHub Actions.

| Folder | Content |
| --- | --- |
| `src/config/site.config.ts` | Name, navigation and one entry per plugin |
| `src/content/docs/<plugin>/` | Pages of a plugin |
| `src/content/changelog/` | Release notes |
| `public/media/<plugin>/` | Images and videos |
| `public/blueprints/<plugin>/` | Graphs copied from the Blueprint editor |

`DOCS_PLAN.md` explains how to add a plugin. `AGENTS.md` describes the design system and every page block.

Built with [Astro](https://astro.build). Blueprint graphs are drawn by [bue-render](public/vendor/bue-render/LICENSE).
