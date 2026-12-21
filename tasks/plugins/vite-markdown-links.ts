/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { dirname, relative, resolve } from "node:path";

import { normalizePath } from "vite";
import type { Plugin } from "vite";

import { rewriteRelativeLinks } from "../utilities/rewrite-markdown-links.ts";

const repoRoot = resolve(import.meta.dirname, "../..");

export const markdownLinks: Plugin = {
  name: "markdown-links",

  transform: {
    filter: {
      id: {
        include: [/\.md\?raw$/],
      },
    },
    handler(code, id) {
      const filePath = normalizePath(id.slice(0, id.indexOf("?")));
      const basePath = dirname(normalizePath(relative(repoRoot, filePath)));
      const match = code.match(/^export default (.*)$/s);

      if (!match) {
        return;
      }

      let source: string;

      try {
        source = JSON.parse(match[1]);
      } catch {
        return;
      }

      return {
        code: `export default ${JSON.stringify(rewriteRelativeLinks(source, basePath))}`,
        map: null,
      };
    },
  },
};
