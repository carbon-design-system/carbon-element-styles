# Documentation and demos

These sections explain where content lives in the documentation site, how it is discovered, and which Vite plugins assemble the element demo pages.

## Overview

The documentation site is a framework-less static site built with [Vite](https://vite.dev/), located in the `docs` directory. It is built from web components, uses [marked](https://marked.js.org/) for Markdown rendering, and [highlight.js](https://highlightjs.org/) for syntax highlighting. There is no router library: navigation state lives in the URL.

| Usage                | Effect                                               |
| -------------------- | ---------------------------------------------------- |
| `npm run dev`        | Starts the documentation dev server with hot reload. |
| `npm run build:docs` | Builds the site for production.                      |

## Architecture

- `docs/index.html` loads `index.scss` and registers the header, navigation, and content regions.
- `docs/index.ts` loads the content inventory, applies the environment, and defines all custom elements with the `cds-es-docs-` prefix.
- `docs/components` contains the web components. Each component renders into its own shadow root with styles imported from a colocated `index.scss`.
- `docs/model` contains the data model: `Environment`, `Inventory`, `NavigationItem`, `Content`, `ScssDoc`, and `BrowserCompatibility`.
- `docs/vite.config.ts` registers the build plugins from `tasks/plugins`.

### Environment and routing

The `Environment` model holds the following state: `path`, `theme`, `mode`, `size`, and `density`. The state is stored in the URL search parameters (for example, `?path=elements/button&theme=g10`), applied as `data-*` attributes on the `<html>` element, and announced through a change event. The layout attributes are picked up by rules in `docs/index.scss`:

```scss
:root[data-mode="#{$mode}"] cds-es-docs-content {
  @include layout.mode($mode);
}
```

This is how the controls in the header switch themes, modes, sizes, and densities without reloading the page.

### Content inventory

All pages live in `docs/content`:

- `docs/content/documentation` holds narrative pages, including this handbook.
- `docs/content/elements` holds one folder per element.

Any folder under `docs/content` that contains an `index.ts` exporting a `NavigationItem` becomes a page. The `vite-docs-inventory` plugin scans the folder tree and generates the `virtual:docs-inventory` module mapping folder paths to navigation items. The `Inventory` model flattens this into a map of `section/page/subpage` keys. In the navigation sidebar, `documentation` pages render in the order defined by their `order` property, and `elements` render sorted by label.

## Narrative pages

Narrative pages render Markdown through the `cds-es-docs-markdown-content` component. A page consists of a small `index.ts` (the navigation item) and a separate `content.ts` that loads a Markdown file and assigns it as `textContent`. Splitting the two files keeps the inventory lightweight; the content is loaded lazily only when its page is visited:

```ts
import type { CdsEsDocsMarkdownContent } from "@/components/MarkdownContent";

import source from "./example.md?raw";

const markdownContent = document.createElement(
  "cds-es-docs-markdown-content",
) as CdsEsDocsMarkdownContent;
markdownContent.textContent = source;

export default markdownContent;
```

Relative repository links in Markdown sources are rewritten to absolute GitHub URLs by the `vite-markdown-links` plugin, based on the location of the Markdown file inside the repository.

## Element pages

Each element page lives in `docs/content/elements/<element>/` and contains:

| File                 | Purpose                                                                                                              |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `index.ts`           | The `NavigationItem`. Its child item IDs must match the demo file names exactly. A test enforces this.               |
| `content.ts`         | Creates the `cds-es-docs-element-demo-content` element. Sets `label`, `scssDoc`, `demos`, `references`, and `notes`. |
| `_demos/<demo>.scss` | One file per demo. Always includes the element styles via `@include <element>.styles;`.                              |
| `_demos/index.html`  | The demo markup shared by all demos of the element.                                                                  |
| `_demos/setup.ts`    | Optional: An exported `setup(frame: ShadowRoot)` callback for demos that need JavaScript.                            |

The page content is assembled from virtual modules provided by the plugins in `tasks/plugins`:

| Plugin               | Import statement                        | Provides                                                                                    |
| -------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------- |
| `vite-scss-docs`     | `virtual:scss-docs/<element>`           | The SassDoc parameters of the element, parsed from its `index.scss`.                        |
| `vite-element-demos` | `virtual:element-demos/<element>`       | A map of demo names to demo modules.                                                        |
| `vite-element-demo`  | `virtual:element-demo/<element>/<demo>` | `css`, `html`, `scssConfig`, `browserCompatibility`, and optional `setup` of a single demo. |
| `vite-scss-config`   | `virtual:scss-config/<element>/<demo>`  | The `$config` map of a demo, used to render the SCSS snippet shown on the site.             |

On the site, each element page renders four tabs through `cds-es-docs-element-demo-content`:

- **Overview**: the live demo, plus references, notes, and browser compatibility of the active demo.
- **Configuration**: the API table built from the `scssDoc` parameters.
- **HTML**: the demo markup.
- **SCSS**: the generated `@include` snippet, reflecting the configuration of the demo.

The demo itself renders inside a shadow root whose only adopted stylesheet is the demo SCSS. This isolation keeps the demos unaffected by page styles.

### Icons in demos

Demo markup can reference Carbon icons with the `{{ cds-icon:<name> }}` placeholder. The `vite-carbon-icons` plugin inlines the corresponding SVG from [`@carbon/icons`](https://github.com/carbon-design-system/carbon/tree/main/packages/icons) at build time. Placeholders that do not match an icon name fail the build.

### Browser compatibility

The `vite-browser-compatibility` plugin compiles the element and demo SCSS with [Lightning CSS](https://lightningcss.dev/), extracts the used CSS features, and looks up their support in [`@mdn/browser-compat-data`](https://github.com/mdn/browser-compat-data). The result populates the browser compatibility table in the Overview tab.

## Adding an element page

1. Create `docs/content/elements/<element>/_demos/` with `index.html`, one `<demo>.scss` per demo, and optionally `setup.ts`.
2. Create `content.ts` and an `index.ts` whose child item IDs match the demo names.
3. Add the page folder name to the inventory by creating `index.ts`; no other registration is needed.
4. Verify with `npm run dev` and `npm test`.

## Testing

Documentation-related behavior is verified by the general Vitest suites, most notably `tests/navigation-items-match-demos.test.ts`, which enforces that every demo has a navigation item and every navigation item has a demo. Run `npm test` from the repository root; the tests execute against the source files, so no build is required.
