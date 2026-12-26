/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { expect, test } from "vitest";

import { rewriteRelativeLinks } from "./rewrite-markdown-links.ts";

test("Resolves links relative to the base path", () => {
  const source = "See the [button styles](./button.md) for details.";

  expect(rewriteRelativeLinks(source, "docs/content/elements/button")).toBe(
    "See the [button styles](https://github.com/carbon-design-system/carbon-element-styles/blob/main/docs/content/elements/button/button.md) for details.",
  );
});

test("Resolves parent directory traversal", () => {
  const source = "See the [README](../README.md).";

  expect(rewriteRelativeLinks(source, "docs/content/elements/button")).toBe(
    "See the [README](https://github.com/carbon-design-system/carbon-element-styles/blob/main/docs/content/elements/README.md).",
  );
});

test("Resolves links from the repository root", () => {
  const source = "See the [license](./LICENSE).";

  expect(rewriteRelativeLinks(source, ".")).toBe(
    "See the [license](https://github.com/carbon-design-system/carbon-element-styles/blob/main/LICENSE).",
  );
});

test("Keeps anchors in resolved links", () => {
  const source = "See the [principles](./README.md#guiding-principles).";

  expect(rewriteRelativeLinks(source, "docs/content/documentation/page")).toBe(
    "See the [principles](https://github.com/carbon-design-system/carbon-element-styles/blob/main/docs/content/documentation/page/README.md#guiding-principles).",
  );
});

test("Keeps absolute and same-document links untouched", () => {
  const source = "See [Vite](https://vite.dev/) and [anchors](#overview).";

  expect(rewriteRelativeLinks(source, "docs/content")).toBe(source);
});
