/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { NavigationItem } from "@/model/NavigationItem";

export default new NavigationItem({
  id: "developer-handbook",
  label: "Developer handbook",
  order: 2,
  items: [
    new NavigationItem({
      id: "element-styles",
      label: "Element styles",
      content: () => import("./element-styles/content"),
    }),
    new NavigationItem({
      id: "docs-and-demos",
      label: "Documentation and demos",
      content: () => import("./docs-and-demos/content"),
    }),
  ],
});
