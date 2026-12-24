# Documentation plan

The brief and the state of this site. The steps are explained in `AGENTS.md`, section 5.

## 1. Brief

| Question | Answer |
| --- | --- |
| Site | Spike Plugins: one manual per plugin sold on Fab |
| Plugin documented | Gameplay Common UI 3.0 |
| Readers | UI designers and gameplay programmers, in Blueprint and C++ |
| Engine versions and platforms | Unreal Engine 5.7, 5.8 and 5.9. Win64, Mac, Linux |
| Language | English |
| Accent | `custom`: black and white, like the covers on Fab |

## 2. Where the facts come from

| Fact | Source |
| --- | --- |
| Class, node, struct and enum reference | Generated from the plugin's public headers |
| List of settings | Generated from the definition of the example catalog, `DA_ExampleSettingCatalog` |
| Guides | The previous manual, with every name checked against the source |
| Captures and videos | The plugin's own examples, on a demo level |

## 3. Adding another plugin

1. Add an entry to `manuals` in `src/config/site.config.ts`: name, tagline, category, version, 16:9 cover, `gallery` (captures and clips for full screen) and the Fab link. It appears by itself in the plugin list, the switcher of the docs and the carousel of the home page. Filters show up from the second plugin on.
   Give it a look of its own in `src/config/themes/<plugin-id>.ts` (copy the one of Gameplay Common UI) and set it as `theme`.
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
