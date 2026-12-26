# Element styles

These sections are written for contributors who want to add or change elements. They explain how the element styles in `@carbon/element-styles` are structured, how they work, and how they are built. For usage documentation, see the [README](../../../../../README.md).

## Design model

`@carbon/element-styles` provides styling for native HTML elements and ARIA patterns, guided by three principles from the [README](../../../../../README.md#guiding-principles): platform proximity, logical layouts, and feature foresight.

The library is a [Sass](https://sass-lang.com/) package with a runtime dependency on the tokens of [`@carbon/styles`](https://github.com/carbon-design-system/carbon/tree/main/packages/styles). It does not ship JavaScript.

## Package layout

| Path              | Purpose                                                                                     | Shipped |
| ----------------- | ------------------------------------------------------------------------------------------- | ------- |
| `index.scss`      | Package entry point. Forwards the Carbon token utilities and the layout module.             | Yes     |
| `scss/config/`    | Global configuration: `$prefix` for custom properties and `$cascade-layer-name`.            | Yes     |
| `scss/elements/`  | One folder per element.                                                                     | Yes     |
| `scss/layout/`    | Contextual layout tokens: `density`, `mode`, and `size`.                                    | Yes     |
| `scss/utilities/` | Utilities and internal helpers: `cascade-layer`, `tokens`, `guards`, `carbon`, and `icons`. | Yes     |
| `scss/prebuilt/`  | Entry points for the prebuilt stylesheets: `productive`, `expressive`, and `editorial`.     | Yes     |
| `css/prebuilt/`   | Generated CSS output of the prebuilts. Never edit manually.                                 | Yes     |
| `tasks/`          | Build scripts and the Vite plugins powering the documentation site.                         | No      |
| `tests/`          | Cross-cutting test suites. Element-specific tests live next to their source files.          | No      |

## Anatomy of an element

Every public element lives in `scss/elements/<name>/index.scss` and follows the same contract:

1. A `$config` variable, declared with `!default`, that users can override through the `with` syntax of Sass.
2. A private `$-default-config` map with the default options for the element.
3. A public `styles($config)` mixin that deep-merges the default config with the passed config, wraps all output in a cascade layer, and emits styles on the configured selector.

The button element is a representative example:

```scss
$config: () !default;

$-default-config: (
  selector: "button",
  kind: "secondary",
);

/// @group button
/// @param {Map} config [()]
/// @param {Selector} config.selector ['button']
/// @param {'primary' | 'secondary' | 'tertiary' | 'ghost'} config.kind ['secondary']
@mixin styles($config: $config) {
  $props: map.deep-merge($-default-config, $config);

  @include cascade-layer.wrap {
    #{map.get($props, "selector")} {
      // element styles
    }
  }
}
```

Keep the following rules in mind when writing an element:

- The default `selector` matches the native element without requiring extra markup.
- All declarations go inside `cascade-layer.wrap`. Nested `wrap` calls merge into a single `@layer` block.
- Document every config option in SassDoc comments (`@group`, `@param`). The documentation site parses them to build the Configuration table.
- Use the `guards` mixins instead of raw `@media` queries (see "Guards" below).
- Consume Carbon tokens from `@carbon/styles` (for example, `theme.$focus`) rather than hard-coded values.

### Guards

The `scss/utilities/guards` module gates styles behind media queries that reflect the user's device capabilities and preferences. Using them instead of raw `@media` queries keeps interactive states and motion opt-in:

- **`guards.hover`** applies styles only on devices with a hover-capable input mechanism (`@media (any-hover: hover)`). This prevents sticky hover styles on touch devices:

  ```scss
  @include guards.hover {
    &:enabled:hover {
      background-color: carbon-button.$button-primary-hover;
    }
  }
  ```

- **`guards.motion`** applies animated styles only for users without a reduced-motion preference on devices that can meaningfully display motion (`@media (prefers-reduced-motion: no-preference) and (update: fast)`):

  ```scss
  @include guards.motion {
    transition: background-color layout.$mode--transition-duration;
  }
  ```

Internal building blocks use the same pattern but live in underscore-prefixed folders. For example, `_heading` is configured and included by each `heading-level-*` element, and `_labelled-input` composes the `label` and `_input` elements for the various input types.

**Important:** These internal building blocks are not part of the semver contract and can change at any time; do not treat them as part of the public API.

## Contextual layout tokens

Elements read their size, density, and mode from contextual tokens instead of owning them. The `scss/utilities/tokens` module implements them as CSS custom properties with the configurable `$prefix` (default `es`).

**Note:** This prefix is itself preceded by the `@carbon/styles` prefix, so the emitted custom properties are fully qualified (for example, `--cds-es-…`):

- `layout.density("condensed" | "normal")` sets `$density--padding`.
- `layout.mode("productive" | "expressive")` sets `$mode--*` constants and emits the matching `mode--*` type styles, such as `mode--body` and `mode--heading`.
- `layout.size("xs" … "xl")` sets `$size--block-size` and the matching padding tokens.

Modules emit these tokens on `:root` (or any container), and elements consume them through the corresponding variables. This keeps layout decisions with the surrounding page or zone, as described in the [README](../../../../../README.md#logical-layouts).

## Carbon tokens

The library relies on a Carbon theme being present in the consuming page. Two mixins in `scss/utilities/carbon` help with that:

- `emit-carbon-tokens($theme-name)` emits a Carbon theme as custom properties, including the component tokens the elements need (button, tag, content-switcher) and the type tokens.
- `emit-carbon-colors` emits the full palette of IBM Design Language colors as custom properties.

## Icons

Elements render icons with CSS masks. The masks are generated into `scss/utilities/_icons.scss` by `tasks/build-icons.ts` from the icon names listed in `tasks/_icons.ts`:

```console
npm run build:icons
```

To add an icon, add its name to `tasks/_icons.ts` and rerun the build. Never edit `_icons.scss` manually. Icons inherit their color through `currentColor` and are applied with the icon mixin named after the icon, for example, `@include icons.search;`.

## Prebuilts

Prebuilts are opinionated, ready-to-use stylesheets. Each lives in `scss/prebuilt/<name>/` and consists of an `index.scss` entry point, a `_layout.scss` partial that fixes density, mode, and size, and an `_elements.scss` partial that includes all elements:

| Prebuilt     | Layout             | Elements             |
| ------------ | ------------------ | -------------------- |
| `productive` | Productive, medium | All                  |
| `expressive` | Expressive, large  | All                  |
| `editorial`  | Expressive, large  | Non-interactive only |

Running `npm run build:prebuilts` compiles each prebuilt to `css/prebuilt/<name>.css` and prepends the license banner. The productive and expressive prebuilts must include every public element, which is enforced by tests.

## Testing and quality gates

Quality checks run on every pull request:

| Command                  | Effect                                                           |
| ------------------------ | ---------------------------------------------------------------- |
| `npm run format:check`   | Checks formatting with oxfmt.                                    |
| `npm run lint`           | Lints with oxlint, warnings denied.                              |
| `npm run typecheck`      | Type-checks tasks and docs with `tsc`.                           |
| `npm test`               | Runs the Vitest suites.                                          |
| `npm run test:postbuild` | Runs tests against the build output (run `npm run build` first). |

The test suites encode the contracts described above:

- Every public element exposes a functioning `styles` mixin.
- All element styles are wrapped in the cascade layer.
- The prebuilts include all public elements.
- Navigation item IDs match the demo files (see [documentation and demos](../docs-and-demos/docs-and-demos.md)).
- No deprecated CSS features are used.
- All source files carry a valid copyright header.

## Adding a new element

1. Create `scss/elements/<name>/index.scss` following the anatomy above, including the `$config` variable, `$-default-config`, and the `styles` mixin with SassDoc comments.
2. Add the element to the `_elements.scss` partials of the `productive` and `expressive` prebuilts (and `editorial` if it is non-interactive).
3. If the element needs icons that aren't included yet, add them to `tasks/_icons.ts` and run `npm run build:icons`.
4. Document the element on the site as described in the [documentation and demos](../docs-and-demos/docs-and-demos.md).
5. Run `npm run check`, `npm test`, and (after `npm run build`) `npm run test:postbuild`.
