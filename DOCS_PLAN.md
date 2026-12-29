# Documentation plan

The brief and the state of this site. The steps are explained in `AGENTS.md`, section 5.

## 1. Brief

| Question | Answer |
| --- | --- |
| Site | Spike Plugins: one manual per plugin sold on Fab |
| Plugins documented | Gameplay Common UI 3.0, Tween Motion 1.0, Narrative Graph 1.0 |
| Readers | UI designers, narrative designers and gameplay programmers, in Blueprint and C++ |
| Engine versions and platforms | Unreal Engine 5.7, 5.8 and 5.9 (Tween Motion: 5.9; Narrative Graph: 5.8 and 5.9). Win64, Mac, Linux (Narrative Graph: only tested on Windows) |
| Language | English |
| Look | Black, white and grays for every plugin (`AGENTS.md`, section 1) |

## 2. Where the facts come from

| Fact | Source |
| --- | --- |
| Class, node, struct and enum reference | Generated from the plugin's public headers |
| List of settings | Generated from the definition of the example catalog, `DA_ExampleSettingCatalog` |
| Guides | The previous manual, with every name checked against the source |
| Captures and videos | The plugin's own examples, on a demo level |
| Nodes and properties of Tween Motion | Read from the plugin's public headers and its property list |
| Narrative Graph | The manual that lived in the site of Layoff Studios until 2026-12-29, written from the source of 1.0.0. Captures from the art of the store page |

## 3. Adding another plugin

1. Add an entry to `manuals` in `src/config/site.config.ts`: name, tagline, category, version, 16:9 cover, `gallery` (captures and clips for full screen) and the Fab link. It appears by itself in the plugin list, the switcher of the docs and the carousel of the home page. Filters show up from the second plugin on.
   It needs a 16:9 `coverImage`; the look of its pages is the same as the others.
2. Put its pages in `src/content/docs/<plugin-id>/`, with `manual: <plugin-id>` in the frontmatter.
3. Put its media in `public/media/<plugin-id>/` and its graphs in `public/blueprints/<plugin-id>/`.
4. Write its release note in `src/content/changelog/` with `manual: <plugin-id>`. The plugin with the newest release opens the carousel.
5. Run `npm run verify` and push to `main`: GitHub Actions publishes the site.

## 4. Pages of Gameplay Common UI

| File in `src/content/docs/gameplay-common-ui/` | Title | Section |
| --- | --- | --- |
| `overview.mdx` | Gameplay Common UI | getting-started |
| `installation.mdx` | Installation | getting-started |
| `quick-start.mdx` | Quick Start | getting-started |
| `examples-showcase.mdx` | Examples Showcase | getting-started |
| `architecture.mdx` | How the framework is organized | getting-started |
| `ui-policy.mdx` | The UI Policy | core |
| `primary-layout.mdx` | Primary layout and layers | core |
| `pushing-widgets.mdx` | Pushing, popping and finding widgets | core |
| `activatable-widgets.mdx` | Activatable widgets | core |
| `transitions.mdx` | Transitions | core |
| `layer-suppression.mdx` | Layer suppression | core |
| `moving-widgets.mdx` | Moving widgets between layers | core |
| `dialogs.mdx` | Dialogs | systems |
| `notifications.mdx` | Notifications | systems |
| `screen-fade-and-busy-overlay.mdx` | Screen fade and busy overlay | systems |
| `themes.mdx` | Themes | systems |
| `extensions-and-game-features.mdx` | UI extensions and Game Features | systems |
| `pause-and-controller.mdx` | Game pause and controller loss | systems |
| `widget-gallery.mdx` | Widget gallery | widgets |
| `screens.mdx` | Screens | widgets |
| `components.mdx` | Components | widgets |
| `async-nodes.mdx` | Async Blueprint nodes | widgets |
| `blueprint-nodes.mdx` | Blueprint node library | widgets |
| `settings-overview.mdx` | The settings module | settings |
| `custom-settings.mdx` | Add your own settings | settings |
| `settings-building-blocks.mdx` | Conditions, effects and sources | settings |
| `settings-storage.mdx` | Where settings are saved | settings |
| `settings-screen.mdx` | The settings screen | settings |
| `customizing-entries.mdx` | Entries and details | settings |
| `input-settings.mdx` | Input settings and key rebinding | settings |
| `audio-settings.mdx` | Audio settings | settings |
| `accessibility.mdx` | Accessibility | settings |
| `performance-stats.mdx` | Performance and latency | settings |
| `settings-list.mdx` | Every setting | settings |
| `project-settings.mdx` | Project settings | reference |
| `class-reference-core.mdx` | Core classes | reference |
| `class-reference-subsystems.mdx` | Subsystems | reference |
| `class-reference-widgets.mdx` | Widget classes | reference |
| `class-reference-settings.mdx` | Settings classes | reference |
| `class-reference-settings-widgets.mdx` | Settings widgets | reference |
| `class-reference-types.mdx` | Structs and enums | reference |
| `gameplay-tags.mdx` | Gameplay tags | reference |
| `example-content.mdx` | Example content | reference |
| `engine-versions.mdx` | Engine versions | reference |
| `debugging.mdx` | Debugging | help |
| `troubleshooting.mdx` | Troubleshooting | help |
| `upgrading.mdx` | Upgrading | help |

## 5. Pages of Tween Motion

| File in `src/content/docs/tween-motion/` | Title | Section |
| --- | --- | --- |
| `overview.mdx` | Tween Motion | getting-started |
| `demo.mdx` | Try the demo | getting-started |
| `installation.mdx` | Installation | getting-started |
| `first-motion.mdx` | Your first motion | getting-started |
| `examples.mdx` | Examples | getting-started |
| `states-and-clips.mdx` | States and clips | core |
| `curves-and-tokens.mdx` | Curves and tokens | core |
| `motion-window.mdx` | The motion window | core |
| `library.mdx` | The library | core |
| `surface-and-text.mdx` | Surface and Text | core |
| `in-your-game.mdx` | In a real game | systems |
| `screens.mdx` | Screens | systems |
| `lists-and-layout.mdx` | Lists and layout | systems |
| `less-motion.mdx` | Less motion | systems |
| `nodes.mdx` | Blueprint nodes | reference |
| `properties.mdx` | Properties | reference |
| `cpp.mdx` | C++ | reference |
| `text-and-agents.mdx` | Text format and AI agents | reference |
| `packaging.mdx` | Packaging | reference |
| `debugger.mdx` | Debugger | reference |
| `troubleshooting.mdx` | Troubleshooting | help |

## 6. Pages of Narrative Graph

| File in `src/content/docs/narrative-graph/` | Title | Section |
| --- | --- | --- |
| `overview.mdx` | Narrative Graph | getting-started |
| `installation.mdx` | Installation | getting-started |
| `first-narrative.mdx` | Your first narrative | getting-started |
| `editor.mdx` | The editor | core |
| `beats.mdx` | Narrative Beat | core |
| `flow-nodes.mdx` | Flow nodes | core |
| `tasks.mdx` | Tasks | core |
| `conditions.mdx` | Conditions | core |
| `facts-decisions-events.mdx` | Facts, Decisions and Events | core |
| `variables-and-bindings.mdx` | Variables and linked values | core |
| `roles-and-awareness.mdx` | Roles and Awareness | core |
| `actors.mdx` | Connect actors | systems |
| `cutscenes.mdx` | Cutscenes | systems |
| `multiplayer.mdx` | Multiplayer | systems |
| `save-and-players.mdx` | Save, checkpoints and players | systems |
| `database.mdx` | Narrative Database | systems |
| `database-window.mdx` | The database window | systems |
| `director.mdx` | Narrative Director | systems |
| `references-window.mdx` | Who uses a narrative | systems |
| `blueprint-and-cpp.mdx` | Talk to the narratives | guides |
| `custom-tasks.mdx` | Create your own Task | guides |
| `custom-types.mdx` | Conditions, nodes and other types | guides |
| `scripting.mdx` | Build graphs by script | guides |
| `ai-toolset.mdx` | AI assistants | guides |
| `settings.mdx` | Settings | reference |
| `cpp-reference.mdx` | C++ reference | reference |
| `debugging.mdx` | Watch it run | help |
| `troubleshooting.mdx` | Troubleshooting | help |

Its graphs that are not Blueprint ones are drawn by `FlowGraph`, from the files in `src/content/graphs/narrative-graph/`.

Waiting for the page on Fab to be public: `externalUrl` in the config, and the note "Where to get it" in `installation.mdx`.

Captures still missing, with the page where each one goes:

| Page | What it shows |
| --- | --- |
| `actors.mdx` | Clip: a door that opens when a Fact becomes true |
| `custom-tasks.mdx` | The Class Defaults of a Task made in Blueprint |
| `custom-types.mdx` | A node that shows a letter, drawn by a widget |
| `database-window.mdx` | Clip: a wire dragged from one narrative to another, in the Map |
| `editor.mdx` | Clips: a Task dragged from the Toolbox into a Beat, and a graph before and after Format |
| `first-narrative.mdx` | Clip: the player walks through three places and a wall disappears |
| `tasks.mdx` | The Details of a Wait For Narrative Event |
| `variables-and-bindings.mdx` | The menu of the link button, open beside a field |
