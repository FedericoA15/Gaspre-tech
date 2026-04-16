/**
 * Phase 1 — getActiveLeafPaths
 *
 * Returns all full paths of ACTIVE leaf nodes, ordered alphabetically.
 *
 * Rules:
 * - A leaf is a node with no subcategories (or empty subcategories).
 * - A node is included ONLY if it AND ALL its ancestors are active.
 * - Paths are joined with "/" using the node names.
 * - Result is sorted alphabetically using locale-aware comparison.
 *
 * Complexity: O(n log n) — O(n) traversal + O(k log k) sort where k = leaf count.
 * Space: O(d) for traversal stack, where d = max depth.
 *
 * Design note: We use our own stack here (not the generic traverse()) because
 * we need to propagate and track the "all ancestors are active" invariant.
 * The generic traverse() does not carry active-status metadata per path.
 */

import { Category } from "../domain/types";

interface Frame {
  node: Category;
  pathSegments: string[];
  allAncestorsActive: boolean;
  ancestors: Set<number>; // for cycle detection
}

export function getActiveLeafPaths(root: Category): string[] {
  const paths: string[] = [];

  const stack: Frame[] = [
    {
      node: root,
      pathSegments: [root.name],
      allAncestorsActive: true, // root has no ancestors
      ancestors: new Set<number>(),
    },
  ];

  while (stack.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const { node, pathSegments, allAncestorsActive, ancestors } = stack.pop()!;

    // Cycle detection
    if (ancestors.has(node.id)) continue;

    const isActive = allAncestorsActive && node.active;
    const isLeaf =
      !Array.isArray(node.subcategories) || node.subcategories.length === 0;

    if (isActive && isLeaf) {
      paths.push(pathSegments.join("/"));
    }

    if (Array.isArray(node.subcategories)) {
      const childAncestors = new Set(ancestors);
      childAncestors.add(node.id);

      // Push in reverse so leftmost child is processed first
      for (let i = node.subcategories.length - 1; i >= 0; i--) {
        const child = node.subcategories[i];
        if (child == null) continue;

        stack.push({
          node: child,
          pathSegments: [...pathSegments, child.name],
          allAncestorsActive: isActive, // propagate: if current is inactive, children inherit false
          ancestors: childAncestors,
        });
      }
    }
  }

  return paths.sort((a, b) => a.localeCompare(b));
}
