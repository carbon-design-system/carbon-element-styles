/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * Compares two navigation items by their optional numeric `order`, falling
 * back to comparing their labels.
 */
export class NavigationItem {
  id: string;
  key?: string;
  label: string;
  order?: number;
  items?: NavigationItem[];
  content?: () => Promise<{ default: unknown }>;

  constructor({
    id,
    label,
    order,
    items,
    content,
  }: {
    id: NavigationItem["id"];
    label: NavigationItem["label"];
    order?: NavigationItem["order"];
    items?: NavigationItem["items"];
    content?: NavigationItem["content"];
  }) {
    this.id = id;
    this.label = label;
    this.order = order;
    this.items = items;
    this.content = content;

    for (const child of this.items ?? []) {
      child.key = id;
      child.content ??= content;
    }
  }

  static compare(a: NavigationItem, b: NavigationItem): number {
    const orderA = a.order ?? Number.POSITIVE_INFINITY;
    const orderB = b.order ?? Number.POSITIVE_INFINITY;

    if (orderA !== orderB) {
      return orderA - orderB;
    }

    return a.label.localeCompare(b.label);
  }
}
