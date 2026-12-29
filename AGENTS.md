# AGENTS.md — AI Assistant Guide for `ue-manual-template`

> **Purpose:** This file standardizes how AI coding assistants (Antigravity, Claude, Codex, Cursor, Copilot, etc.) build and maintain documentation sites forked from **UE Manual Template**. Read this file before modifying layouts, styles, configuration, or writing new documentation pages.
>
> **Asked to document a plugin?** Go to [section 5](#5-documenting-a-plugin-the-workflow) and follow its phases with `DOCS_PLAN.md`.

---

## 1. Mission & Design Philosophy

This repository is a **fork-ready, zero-lock-in static documentation and product showcase kit** for **Unreal Engine, Unity, Godot, and game-dev plugins**, deployed to **GitHub Pages**.

It supports two first-class modes from the exact same codebase:
1. **Single-Plugin Manual Mode:** Keep **1 entry** in `siteConfig.manuals` (`src/config/site.config.ts`). The sidebar manual switcher stays hidden automatically.
2. **Multi-Plugin Documentation Hub Mode:** Add **2+ entries** in `siteConfig.manuals`, or set `site.hub: 'always'` to show the catalog from the first plugin on (this site does). The site automatically enables the `/hub` catalog, topics and sidebars per manual and Prev/Next pagination per manual.

### Non-Negotiable Principles
- **No Hardcoding:** Never hardcode plugin names, repo URLs, engine versions, or navigation items inside layouts or components. Always read from `@config/site` or frontmatter.
- **No Utility-Framework Lock-In:** This project uses **layered Vanilla CSS** (`@layer reset, tokens, base, layout, prose, components, utilities;`) with semantic CSS Custom Properties in `src/styles/tokens.css`. **Do NOT install Tailwind CSS** unless the user explicitly asks for it.
- **Minimal and monochrome (decided by the owner on 2026-12-29):**
  - The interface is **black, white and grays only**, in both themes: background, bars, buttons, borders, callouts. Color belongs to the content: covers, captures, videos, Blueprint graphs and code (Dark+ / Light+ of VS Code) keep their own.
  - **No look per plugin.** Every plugin has the same pages; its first page opens with a plain banner (`PluginBanner.astro`) with name, version, engines, links and cover.
  - **Quiet motion.** Three things only: the smooth wheel scroll with its elastic edge at the top and the end of a page (`scripts/scroll.ts`), a short fade when the theme changes, and a short fade between pages (`styles/transitions.css`). Hover may fade a color in `--duration-fast`. Nothing else: no entrances, parallax, tilt, particles, gliding markers or animated heights, and no animation libraries.
  - **Typography is Geist** for everything that is read and **Geist Mono** only for code (`<pre>`, `<code>`, signatures, file paths, API symbols).
  - **Icons are Phosphor**, regular weight. Astro: `core/Icon.astro` with a name of `config/icons.ts`. React: import one icon per file from `@phosphor-icons/react/dist/ssr/<Name>`. Do not draw icons by hand or mix libraries.
  - Hierarchy comes from size, weight and space first, then from 1px lines. Avoid cards inside cards, badges, decorative window dots and shadows (only popovers and dialogs have one).
  - **Everything is in rem.** The root size in `reset.css` sets the scale (16px on phones, 18px on desktops). Write px only for hairlines and media queries. Do not go below `--text-2xs`.
  - Every block must be legible in both `[data-theme="dark"]` and `[data-theme="light"]`. Text needs 4.5:1; text on an `--accent` fill uses `--accent-ink`.
- **The repository stays out of the site:** readers never get a link to it. `engine.repositoryUrl` and `engine.editDocsBaseUrl` are public switches ("Edit on GitHub", "Report an issue", "GitHub releases"): do not fill them in without the user's OK. Help goes to `site.support`.
- **Images are never cropped:** covers are 16:9 and drawn whole (`object-fit: contain`). Covers and media open full screen through `media/FullscreenButton.tsx` or `media/Lightbox.tsx`.
- **Keyboard-first:** Every interactive block works with the keyboard and keeps a visible focus ring. Modals are native `<dialog>` elements opened with `showModal()`.
- **GitHub Pages Subpath Safety:** Every internal route (`href`) and static asset (`public/media/...`) MUST pass through `withBase()` from `src/utils/url.ts`. Plain Markdown links and images (`[x](/docs/y)`) are prefixed at build time by `astro.config.mjs`; raw HTML and component code are not. Never assume the site is hosted at `/`; forks are commonly hosted at `https://<user>.github.io/<repo-name>/`.

---

## 2. Repository Map

```text
├── template.json                    # Active mode: `example` or `cleared` (section 5)
├── DOCS_PLAN.md                     # Brief, facts, page list and progress of the user's docs
├── templates/pages/                 # Page templates for the user's docs
├── examples/                        # The example site: config, home, docs, changelog. Reference only
├── scripts/                         # `template.mjs` (modes), `check-docs.mjs` (`npm run docs:check`)
├── AGENTS.md                        # You are here — AI architecture & standards contract
├── astro.config.mjs                 # Auto GitHub Pages site/base + Shiki IDE code transformer
├── src/
│   ├── config/site.config.ts        # The user's site: branding, manuals[], nav, features
│   ├── config/types.ts              # Every option of `site.config.ts`, documented
│   ├── config/site.ts               # Config of the active mode. Components import `@config/site`
│   ├── config/icons.ts              # Phosphor icons used by Astro components (`IconName`)
│   ├── content.config.ts            # Zod schemas for `docs` and `changelog` collections
│   ├── utils/
│   │   ├── url.ts                   # `withBase()`, `stripBase()`, `isActivePath()`
│   │   ├── nav.ts                   # Hub mode, top bar destinations, engine ranges
│   │   └── docs.ts                  # Topics and pages of a manual, prev/next pagination
│   ├── scripts/toc.ts               # Marks the section being read
│   ├── scripts/shell.ts             # Theme, dialogs, copy buttons, shortcuts
│   ├── scripts/scroll.ts            # Smooth scroll and elastic edge
│   ├── layouts/
│   │   ├── BaseLayout.astro         # HTML shell: top bar, footer, search, theme boot
│   │   └── DocsLayout.astro         # Docs: topic tabs, pages of the topic, article, on this page
│   ├── pages/
│   │   ├── index.astro              # `components/home/Home.astro`
│   │   ├── hub.astro                # List of plugins
│   │   ├── docs/index.astro         # Every page, by plugin and topic
│   │   ├── docs/[...slug].astro     # Static dynamic route for all MDX docs
│   │   ├── changelog.astro          # Releases (`changes[]` rows from frontmatter)
│   │   ├── dev/[...slug].astro      # Optional static Dev Console (`features.devConsole`)
│   │   ├── search-index.json.ts     # Search suggestions, and full search during `npm run dev`
│   │   └── 404.astro                # Static 404 page for GitHub Pages
│   ├── content/
│   │   ├── docs/**/*.{md,mdx}       # Documentation pages (auto-routed & Pagefind-indexed)
│   │   └── changelog/**/*.{md,mdx}  # Release notes
│   ├── styles/
│   │   ├── index.css                # Strict CSS cascade layer order
│   │   ├── tokens.css               # Grays of both themes, type scale, geometry
│   │   ├── reset.css / base.css     # Reset, root size, headings, focus rings
│   │   ├── layout.css               # Top bar, topics, plugin banner, docs grid, drawer, footer
│   │   ├── components.css           # All kit blocks, media frames, code windows, search, cards
│   │   ├── transitions.css          # Fade of the theme and between pages
│   │   └── prose.css                # Markdown typography
│   └── components/                  # See Component Inventory below
├── public/
│   ├── blueprints/                  # Raw UE Blueprint clipboard files for BlueprintGraph
│   ├── examples/                    # Media of the example site (not published in `cleared`)
│   ├── media/                       # Screenshots, posters, local .mp4/.webm viewport loops
│   ├── vendor/bue-render/           # Bundled MIT blueprintUE renderer assets
│   ├── favicon.svg
│   └── .nojekyll                    # Required so GitHub Pages serves `_astro/` assets
```

---

## 3. Built-In Component Inventory (Prefer These Before Building Custom Ones)

Always hydrate React islands (`.tsx`) with `client:visible` (below the fold) or `client:load` / `client:idle` (above the fold). Astro components (`.astro`) require no client directive and ship zero JS.

### Visual Media & Showcase (`src/components/media/`)
| Component | Type | Best Use Case |
| --- | --- | --- |
| `ScreenshotFrame` | React | Framed editor/viewport screenshot with click-to-zoom fullscreen Lightbox (`chrome="editor" \| "clean"`) |
| `ImageCompare` | React | Interactive Before/After drag & keyboard slider (Clay vs Lit, Default vs Plugin Shader, LOD0 vs LOD3) |
| `RenderPassViewer` | React | Multi-tab viewport pass switcher (3+ render buffers, lighting modes, or states) + Lightbox |
| `ImageHotspots` | React | Annotated editor screenshot with numbered clickable hotspot pins (`x%`, `y%`, `title`, `description`) |
| `VideoShowcase` | React | Local auto-pausing `.mp4`/`.webm` (`ambientLoop={true}` for GIF replacement) OR privacy-first YouTube/Vimeo click facade |
| `FullscreenButton` | React | "Full screen" button of a card: opens its cover, captures and clips (`items`, `title`, `actions`) in the viewer |
| `MediaGallery` | React | Responsive multi-image grid with keyboard-navigable multi-slide Lightbox |

### Unreal Engine / Game-Dev Documentation Blocks (`src/components/docs/`)
| Component | Type | Best Use Case |
| --- | --- | --- |
| `BlueprintGraph` | React | Full interactive, zoomable/pannable Unreal Blueprint Graph powered by bundled MIT `bue-render` (`public/vendor/bue-render/`). Accepts raw UE `Ctrl+C` clipboard text (`code`), saved files (`src="/blueprints/*.txt"`), or remote `blueprintId` (`blueprintue.com/render/<id>/`). Includes one-click **Copy for UE** + fullscreen. |
| `BlueprintNode` | Astro | Compact single-node Blueprint API diagram (`kind`: `function \| pure \| event \| macro \| latent`, color-coded pins, optional `cppSignature`) |
| `PerfChart` | React | Animated GPU/CPU/VRAM/Draw-Call benchmark bar chart comparing Baseline vs Plugin with `%` deltas |
| `CVarTable` | React | Searchable, category-filterable Console Variable (`r.MyPlugin.*`) table with one-click copy command |
| `CodeTabs` | React | Multi-workflow IDE code switcher (Unreal C++ / Blueprint Flow / `DefaultEngine.ini` / HLSL / Unity C#) with syntax highlighting & Copy |
| `Cpp` | Astro | Inline code colored as C++, for components. Markdown `` `inline code` `` gets it by itself |
| `ParamTable` | Astro | Structured `UPROPERTY`, Blueprint Pin, or API parameter table (`name`, `type`, `default`, `required`, `description`) |
| `FileTree` | Astro | IDE-style `.uplugin` / module folder structure with badges (`Runtime`, `Editor`, `HLSL`) and highlighted rows |
| `ShortcutBar` | Astro | Editor hotkey / shortcut cheat-sheet grid |
| `Accordion` | React | Native `<details>` panels for Troubleshooting, Packaging Error, and Migration FAQ panels |
| `EngineCompat` | Astro | Engine version & platform badge strip (`UE 5.3–5.5`, `Win64`, `Linux`, `macOS`) |
| `Callout` | Astro | Semantic callout box (`variant`: `note \| tip \| warning \| danger \| engine`) |
| `Steps` + `StepItem` | Astro | Numbered installation / setup guides |
| `FeatureCard` | Astro | Clean modular link or capability card |

### How a reader moves around
- **Top bar** (`core/SiteHeader.astro`): Plugins, Documentation, Changelog, search, theme. Below 1024px the links and all topics are in a drawer.
- **Topic tabs** (`docs-shell/TopicTabs.astro`): the `sidebarSections` of the manual that have pages. Keep them to about seven, with short labels.
- **Sidebar**: the plugin switcher and only the pages of the open topic. **On this page** is at the right from 1280px on, and in a sheet on phones.
- Previous and Next go through all topics in order. Every page is a normal page load, fetched while the pointer is over the link. `BaseLayout.astro` keeps `main` and the footer in `[data-elastic]`, which moves at the edges: put anything `position: fixed` outside it.

### Conventions for New Blocks
- Put `kit-block` on the root element: it sets the vertical rhythm inside prose.
- Style it in `src/styles/components.css`, reusing `.frame`, `.code-head`, `.tag`, `.chip`, `.pill`, `.copy-btn` and `.btn` before adding classes. No inline styles, except values computed from props.
- React islands: copy with `useCopy()` and move between tabs with `handleTabKeys` (`src/components/ui/`); fullscreen images go through `media/Lightbox.tsx`.
- Render meaningful HTML on the server, so content is searchable and readable without JavaScript.

---

## 4. IDE Code Block Formatting Conventions

All Markdown/MDX fenced code blocks use **Shiki** (`dark-plus` and `light-plus`) with our built-in IDE transformer in `astro.config.mjs`, which renders the whole window (language, filename, Copy) at build time:

- **Add a filename header:** `` ```cpp title="Source/MyPlugin/Public/MySubsystem.h" ``
- **Highlight specific lines:** `` ```cpp title="MyActor.cpp" {3,7-9} ``
- **Show diff additions/removals:** Use `` ```diff `` or add `// [!code ++]` / `// [!code --]` inline comments.
- **Language:** always name it (`` ```cpp ``, `` ```ini ``): it highlights the code and is named in the header. Diagrams and console output use `` ```text ``.
- **Inline code** that is C++ (types, signatures, `::`, calls, numbers) is highlighted at build time (`src/utils/cpp.ts`), headings that are only a class name are set as code, and tables with the header `X | Y | Z | Description` put the description under each row.
- **Line numbers:** Enabled automatically on multi-line code blocks (`>= 3` lines); pass `no-numbers` in fence metadata to hide them on ASCII diagrams or shell snippets.

---

## 5. Documenting a Plugin: the Workflow

Follow these phases in order when someone asks you to document a plugin with this kit. `DOCS_PLAN.md` is the shared memory: read it first, keep it current, and continue from it when a session starts again.

### The two modes

| Mode | What the site shows | Where it comes from |
| --- | --- | --- |
| `example` | The showcase of the kit | `examples/` and `public/examples/` |
| `cleared` | Only the user's own site | `src/config/site.config.ts` and `src/content/` |

`template.json` holds the mode. **Never write the user's content into `examples/`, never copy example text into the user's pages, never delete `examples/` to "clean up".** In `cleared` mode it is not published, and it stays the best reference for how a block is used.

### Rules for the content
- **Facts come from the source.** Names, types, defaults, signatures, CVars, versions and numbers are copied from code, config, the user's notes or their answers. If you cannot find something, write it into part 2 of the plan as a question. Never guess, and never publish a guess marked as one.
- **No invented numbers.** `PerfChart` needs measurements with hardware, resolution, scene and build. Without them, describe what drives the cost.
- **No invented media.** Missing captures go into part 4 of the plan. Do not use example images, stock images or empty frames in their place.
- **Write for the reader:** one page answers one question. The result first, then the steps. Short sentences, the exact names shown in the editor, no marketing words.
- **Language:** write in the language of the brief and set `site.lang`. File names stay in English, lowercase, with hyphens: they become the URL.
- **Private things stay private:** nothing listed under "Must NOT be published", no credentials, internal hosts, or personal data found in the source.

### Phase 1 — Clear
1. `npm run template:cleared`. It deletes nothing.
2. Leave `examples/` in place. Only the user decides on `npm run template:remove-examples`, after the site is finished.

### Phase 2 — Discover
1. Read part 1 of `DOCS_PLAN.md` and fill what the source answers: `.uplugin` (name, version, modules, platforms), `Source/**/Public/*.h` (`UCLASS`, `UFUNCTION`, `UPROPERTY`), `TAutoConsoleVariable` / `FAutoConsoleVariableRef`, `Config/*.ini`, `Shaders/`, `Content/`, an existing README or changelog. For other engines read the equivalent manifest and public API.
2. List the facts with their file in part 2.
3. Ask the user everything that is still open in ONE message.

### Phase 3 — Plan (stop here for approval)
1. Fill part 3: one row per page, ordered as a newcomer reads. Usual order: overview, installation, quickstart, one page per feature, reference, performance, troubleshooting. A small plugin needs four or five pages, not fifteen.
2. Choose blocks by what must be shown:

| To show | Use |
| --- | --- |
| A visual change, before and after | `ImageCompare`; three or more states: `RenderPassViewer` |
| Where things are in a panel | `ImageHotspots` |
| Movement | `VideoShowcase` with `ambientLoop` |
| A graph the reader can copy | `BlueprintGraph`; a single node: `BlueprintNode` |
| The same thing in C++, Blueprint, INI | `CodeTabs` |
| Properties, parameters, pins | `ParamTable`; console variables: `CVarTable` |
| Folders and modules | `FileTree` |
| Ordered actions | `Steps` |
| Hotkeys | `ShortcutBar` |
| Problems and fixes | `Accordion` |
| Something that can go wrong | `Callout`, at most two per page |

3. Show the list to the user and **wait for their approval** before writing pages. Tick the box in part 3 when they agree.

### Phase 4 — Set up
1. Fill `src/config/site.config.ts` until no `TODO` is left. Every option is described in `src/config/types.ts`; `examples/site.config.ts` shows all of them in use. One entry in `manuals` for one plugin, more entries for a hub.
2. Leave the look alone: it is the same for every plugin. Give the plugin a 16:9 `coverImage`.
3. Replace `public/favicon.svg`. Put media in `public/media/` and Blueprint text in `public/blueprints/`.
4. The home page (`src/components/home/Home.astro`) fills itself from the config and the pages. Edit it only if the user wants more.

### Phase 5 — Write, page by page
For each row of the plan:
1. Set its status to `writing`. Copy the matching file from `templates/pages/` into `src/content/docs/`.
2. Write it with facts from part 2. Replace every `TODO`, delete every `GUIDE` comment, and delete the parts you have no content for.
3. Look up how a block is used in `examples/content/docs/components/`.
4. Run `npm run docs:check` and fix what it reports for that page.
5. Set the status to `done`. Then start the next page.

### Phase 6 — Verify and hand over
```bash
npm run verify   # docs:check + type check + build. All three must pass.
```
Then open the site with `npm run dev` and look at every new page in dark and light and at phone width. Finish with a short report: pages written, questions still open, media still missing, and anything you could not check. Publishing (`git push`, GitHub Pages) needs the user's OK.

### Later changes
- New page: add a row to part 3, then phase 5 for that row.
- New release: copy `templates/pages/release.mdx` into `src/content/changelog/`, update `version` in the config, and update the pages it affects.
- Changes to the kit itself (components, styles) follow sections 1 to 4. Verify them in both modes: `TEMPLATE_MODE=example npm run build` and `TEMPLATE_MODE=cleared npm run build`.
