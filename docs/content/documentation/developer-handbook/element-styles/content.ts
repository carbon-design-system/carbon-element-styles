/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { CdsEsDocsMarkdownContent } from "@/components/MarkdownContent";

import source from "./element-styles.md?raw";

const markdownContent = document.createElement(
  "cds-es-docs-markdown-content",
) as CdsEsDocsMarkdownContent;
markdownContent.textContent = source;

export default markdownContent;
