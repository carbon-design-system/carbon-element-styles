/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

const githubRepositoryUrl = "https://github.com/carbon-design-system/carbon-element-styles";

/**
 * Rewrites relative Markdown links to absolute GitHub URLs by resolving them
 * against the given base path relative to the repository root.
 */
export function rewriteRelativeLinks(source: string, basePath: string): string {
  return source.replaceAll(/\]\((\.\.?\/[^)]+)\)/g, (_, path: string) => {
    const segments = `${basePath}/${path}`.split("/");
    const resolved: string[] = [];

    for (const segment of segments) {
      if (segment === "..") {
        resolved.pop();
      } else if (segment !== "." && segment !== "") {
        resolved.push(segment);
      }
    }

    return `](${githubRepositoryUrl}/blob/main/${resolved.join("/")})`;
  });
}
