# AGENTS.md — AI Assistant Guide for `ue-manual-template`

> **Purpose:** This file standardizes how AI coding assistants (Antigravity, Claude, Codex, Cursor, Copilot, etc.) build and maintain documentation sites forked from **UE Manual Template**. Read this file before modifying layouts, styles, configuration, or writing new documentation pages.
>
> **Asked to document a plugin?** Go to [section 5](#5-documenting-a-plugin-the-workflow) and follow its phases with `DOCS_PLAN.md`.

---

## 1. Mission & Design Philosophy

This repository is a **fork-ready, zero-lock-in static documentation and product showcase kit** for **Unreal Engine, Unity, Godot, and game-dev plugins**, deployed to **GitHub Pages**.

It supports two first-class modes from the exact same codebase:
1. **Single-Plugin Manual Mode:** Keep **1 entry** in `siteConfig.manuals` (`src/config/site.config.ts`). The sidebar manual switcher stays hidden automatically.
2. **Multi-Plugin Documentation Hub Mode:** Add **2+ entries** in `siteConfig.manuals`, or set `site.hub: 'always'` to show the catalog from the first plugin on (this site does). The site automatically enables the filterable `/hub` catalog, scoped sidebars per manual, Prev/Next pagination per manual, and optional per-manual accent colors (`amber`, `cobalt`, `emerald`, `crimson`, `custom`).

### Non-Negotiable Principles
- **No Hardcoding:** Never hardcode plugin names, repo URLs, engine versions, or navigation items inside layouts or components. Always read from `@config/site` or frontmatter.
- **No Utility-Framework Lock-In:** This project uses **layered Vanilla CSS** (`@layer reset, tokens, base, layout, prose, components, motion, utilities;`) with semantic CSS Custom Properties in `src/styles/tokens.css`. **Do NOT install Tailwind CSS** unless the user explicitly asks for it.
- **Studio-Grade Restraint:**
  - Typography is **Google Sans** (self-hosted, with its optical size axis) for **everything in the UI, headings, labels, badges, keys (`<kbd>`), versions, tables, and body text**, and **JetBrains Mono** **exclusively for code** (`<pre>`, `<code>`, C++/HLSL signatures, file paths, and API symbols). Never apply `font-mono` / `.mono` to regular UI headings, eyebrows, or buttons.
  - **Everything is in rem.** The root size in `reset.css` sets the scale of the whole site (17px on phones, 20px on desktops). Write px only for hairlines (3px or less) and media queries; container queries use rem. Icon sizes given to `Icon` are px at a 16px root.
  - Give things room: sizes and spacing come from `--text-*` and the clamps in `layout.css`; do not go below `--text-2xs`.
  - The neutral look (home, plugin list, changelog) is black and white. The pages of a plugin wear the theme of that plugin (see "Plugin themes" in section 3).
  - Avoid visual clichés: no purple-on-dark neon gradients, no pulsing "new" pill badges above hero headlines, no gradient text fills on keywords, no distracting grid/mesh wallpaper backgrounds, and no excessive card nesting.
  - Every new UI block MUST look legible and high-contrast in **both** `[data-theme="dark"]` and `[data-theme="light"]`.
  - Every animation MUST stop when motion is off: `getMotionLevel()` from `src/utils/motion.ts` in scripts, `useMotionOff()` in React. Both cover `prefers-reduced-motion` and the reader's own setting.
- **Workstation look:** 1px hairlines, flat surfaces, small radii, one accent. Depth comes from `--bg-*` steps; shadows are only for popovers, modals and cards lifted by hover. Use the accent for state and actions, not decoration. Text in the accent color MUST use `--accent-text` (never `--accent`), and text on an accent fill MUST use `--accent-ink`.
- **The repository stays out of the site:** readers never get a link to it. `engine.repositoryUrl` and `engine.editDocsBaseUrl` are public switches ("Edit on GitHub", "Report an issue", "GitHub releases"): do not fill them in without the user's OK. Help goes to `site.support`.
- **Images are never cropped:** covers are 16:9 and drawn whole (`object-fit: contain`). Cards and media open full screen through `media/FullscreenButton.tsx` or `media/Lightbox.tsx`.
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
│   ├── config/themes/*.ts           # Look of each plugin: colors, corners, scene, lights, particles
│   ├── config/motion.ts             # Spatial motion tuning: weight per selector, spring physics
│   ├── config/icons.ts              # Stroke icon paths used by the shell (`IconName`)
│   ├── content.config.ts            # Zod schemas for `docs` and `changelog` collections
│   ├── utils/
│   │   ├── url.ts                   # `withBase()`, `stripBase()`, `isActivePath()`
│   │   ├── nav.ts                   # Hub mode, rail destinations, breadcrumbs
│   │   └── docs.ts                  # Manual-scoped sidebar builder & prev/next pagination
│   ├── scripts/motion.ts            # Spatial motion engine: weight, reveal, tilt, parallax, float
│   ├── scripts/navigate.ts          # Pages of a manual change without a reload
│   ├── scripts/liquid.ts            # The flowing selection of the docs menu
│   ├── scripts/toc.ts               # On this page, reading progress
│   ├── scripts/glide.ts             # Gliding highlight of `[data-glider]` menus
│   ├── scripts/transition.ts        # Theme/accent transitions, and clicks made during any transition
│   ├── scripts/rearrange.ts         # Interruptible gliding of filtered lists
│   ├── scripts/shell.ts             # Theme, accent, drawers, copy buttons, shortcuts, smooth scroll
│   ├── layouts/
│   │   ├── BaseLayout.astro         # HTML shell: command rail, workspace bar, mobile bar, theme boot
│   │   └── DocsLayout.astro         # Docs shell: manual switcher, sidebar, prose, page inspector
│   ├── pages/
│   │   ├── index.astro              # Picks `components/home/Home.astro` or `examples/Home.astro`
│   │   ├── hub.astro                # Multi-plugin Documentation Hub directory
│   │   ├── docs/index.astro         # Auto-discovered docs overview
│   │   ├── docs/[...slug].astro     # Static dynamic route for all MDX docs
│   │   ├── changelog.astro          # Release timeline (`changes[]` rows from frontmatter)
│   │   ├── dev/[...slug].astro      # Optional static Dev Console (`features.devConsole`)
│   │   ├── search-index.json.ts     # Search suggestions, and full search during `npm run dev`
│   │   └── 404.astro                # Static 404 page for GitHub Pages
│   ├── content/
│   │   ├── docs/**/*.{md,mdx}       # Documentation pages (auto-routed & Pagefind-indexed)
│   │   └── changelog/**/*.{md,mdx}  # Release notes
│   ├── styles/
│   │   ├── index.css                # Strict CSS cascade layer order
│   │   ├── tokens.css               # All colors, dark/light surfaces, accent presets, typography
│   │   ├── reset.css / base.css     # Reset, reduced-motion safety, typography, focus rings
│   │   ├── layout.css               # Rail, workspace bar, docs grid, drawers, inspector, footer
│   │   ├── components.css           # All kit blocks, media frames, code windows, search, Hub
│   │   ├── motion.css               # Card depth, entrances, page transitions
│   │   ├── plugin.css               # Pages of a plugin with a theme: scene, panels, way in and out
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

### Plugin themes (`src/config/themes/`, `src/styles/plugin.css`, `src/components/theme/`)
`manuals[].theme` (`ManualTheme` in `types.ts`) gives the pages of a plugin their own colors, corners and scene. Opening the plugin turns the site into it: its cover grows into the scene, the lights switch on, and a wave with sparks starts where the reader clicked.
- **Take the look from the plugin itself:** its style tokens, its captures, the corners of its windows. Write where each value comes from at the top of the theme file.
- **Scene:** one wide capture without text or UI (WebP, under 150 KB). `lights` and embers use the pixel coordinates of that picture (`size`), so they sit on the real lights. A theme without `scene` works too.
- **Contrast:** `accentText` needs 4.5:1 on `surface` and on `canvas`; `panel` stays at 85% opacity or more. Check dark and light.
- **Only on plugin pages:** `html[data-plugin]` carries the theme. A card or slide on a neutral page takes the accent alone, with `data-plugin` and `data-accent="plugin"`.
- **Ways in and out:** a cover that should grow into the scene has `data-plugin-cover={id}` and `data-docs={href}`. `PageTransitions.astro` picks the one on screen; a link without a cover opens the scene like an iris.
- **The text comes first:** after the arrival the scene steps back (`strength` for lights and particles, `quiet` for the picture). If a page is hard to read, raise `quiet` or `veil`, not the text size.
- **`src/scripts/scene.ts`:** particles are a function of the clock, so they go on without a jump from page to page. Keep it free of layout reads and blur filters. Motion `off` draws one still frame, `subtle` has no arrival.

### Moving between pages of a manual (`src/scripts/navigate.ts`, `liquid.ts`)
Pages of the same manual change without loading a new document: menu, panels and scene stay, the parts marked `data-part` are fetched and exchanged, and the selection of the menu flows to the next entry.
- What differs from page to page must be inside a `data-part`, and every docs page needs the same set of parts. Anything else falls back to a normal page load.
- A script that looks at the content of a page runs once per document: start it again on the `ue-kit:page` event of `document` (as `toc.ts` and `motion.ts` do). React blocks need nothing.
- Going to another plugin, the home page or the changelog is a normal navigation with a page transition.

### Conventions for New Blocks
- Put `kit-block` on the root element: it sets the vertical rhythm inside prose.
- Style it in `src/styles/components.css`, reusing `.frame`, `.code-head`, `.tag`, `.chip`, `.pill`, `.copy-btn` and `.btn` before adding classes. No inline styles, except values computed from props.
- React islands: copy with `useCopy()` and move between tabs with `handleTabKeys` (`src/components/ui/`); fullscreen images go through `media/Lightbox.tsx`.
- Render meaningful HTML on the server, so content is searchable and readable without JavaScript.

### Motion, Scroll & Ambient FX (`src/components/motion/`, `src/components/fx/`)

**Spatial motion is on everywhere by default** (`siteConfig.motion`). New cards join it with attributes: `data-tilt` (3D), `data-float` (idle hover, needs `motion.float: true`, off by default), `data-parallax` (image sliding in a clipped frame), `data-enter` (children arrive in sequence on load), `data-weight="0..1"` (scroll reaction), `data-still` (opt out). New page-level blocks get a weight by adding a selector to `MOTION_TARGETS` in `src/config/motion.ts`. Rules:
- The engine owns inline `transform` and `opacity` on its targets. A `transform` set in CSS is overwritten there: use `data-z` for a fixed depth in px. Never animate those on the same element with a CSS transition or another library; wrap it instead.
- A `[data-tilt]` element must not use `overflow: hidden` if its children use `translateZ()` (it flattens the 3D).
- **Smooth, never bouncy:** ease out or use a critically damped spring. Hide the old content before showing the new one: two overlapping texts read as a glitch.
- **A click never makes the page jump:** a block that changes size uses `useSmoothHeight()` (React) or an animated `::details-content` (native `<details>`), and tabs use `useTabMarker()`.
- **Never block, never collide:** the reader can click anything at any time. Prefer CSS transitions (they turn around by themselves) over keyframes; in scripts start from the value on screen, cancel your own running animation, and let the last choice win. Whole-page changes go through `withTransition()`, which also delivers clicks made meanwhile; lists that filter or reorder use `rearrange()`; stacked images use `useCrossfade()`.
- **Frame rate:** never write `inherit` inside a moving element (`border-radius: var(--card-radius)` instead), never run a CSS or WAAPI animation on a target itself, never animate `box-shadow`, and never read layout in the loop. Each of these restyles or repaints cards on every frame.
- Sticky and fixed panels (rail, sidebar, inspector) stay still: no weight, no tilt.
- Text stays heavy (weight 0.7 or more) and never floats inside documentation prose.
- `PageTransitions.astro` must stay above every stylesheet in `<head>`.

| Component | Type | Best Use Case |
| --- | --- | --- |
| `Spatial` | Astro | Puts any content into the spatial system (`weight`, `tilt`, `float`, `still`) |
| `Reveal` | React | Viewport entrance reveal powered by Motion (`direction`, `distance`, `delay`, `duration`) |
| `ScrollChoreography` | React | Scrubbed GSAP ScrollTrigger effects (`effect`: `scale-in \| parallax \| lift`) |
| `ParticleField` | React | Zero-dependency High-DPI Canvas 2D particles (`preset`: `embers \| dust \| constellation \| nodes`) |

---

## 4. IDE Code Block Formatting Conventions

All Markdown/MDX fenced code blocks use **Shiki** (`one-dark-pro` in dark mode, `one-light` in light mode) with our built-in IDE transformer in `astro.config.mjs`, which renders the whole window (dots, filename, language, Copy) at build time:

- **Add a filename header:** `` ```cpp title="Source/MyPlugin/Public/MySubsystem.h" ``
- **Highlight specific lines:** `` ```cpp title="MyActor.cpp" {3,7-9} ``
- **Show diff additions/removals:** Use `` ```diff `` or add `// [!code ++]` / `// [!code --]` inline comments.
- **Language:** always name it (`` ```cpp ``, `` ```ini ``): it colors the code and becomes the badge in the header. Diagrams and console output use `` ```text ``.
- **Inline code** that is C++ (types, signatures, `::`, calls, numbers) is colored at build time (`src/utils/cpp.ts`), headings that are only a class name are set as code, and tables with the header `X | Y | Z | Description` put the description under each row.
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
2. Colors: pick `theme.accent`, or `custom` and edit `src/styles/tokens.css`.
3. Replace `public/favicon.svg`. Put media in `public/media/` and Blueprint text in `public/blueprints/`.
4. The home page (`src/components/home/Home.astro`) fills itself from the config and the pages. Edit it only if the user wants more; `examples/Home.astro` is the richer reference.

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
- Changes to the kit itself (components, styles, motion) follow sections 1 to 4. Verify them in both modes: `TEMPLATE_MODE=example npm run build` and `TEMPLATE_MODE=cleared npm run build`.
