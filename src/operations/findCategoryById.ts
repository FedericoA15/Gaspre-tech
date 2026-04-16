/**
 * Phase 2 — findCategoryById
 *
 * Searches for a category by ID at any depth in the tree.
 * Returns null if not found (does NOT throw).
 *
 * Returned metadata:
 * - node: the found Category
 * - path: full path from root, joined with "/"
 * - depth: 0 for root, 1 for its children, etc.
 * - parentId: null for root, otherwise the parent's id
 * - isLeaf: true if the node has no subcategories (or empty)
 *
 * Complexity: O(n) — visits all nodes until found.
 * Space: O(d) for the traversal stack.
 */

import { Category, SearchResult } from "../domain/types";
import { traverse } from "../traversal/traverse";

export function findCategoryById(
  root: Category,
  id: number,
): SearchResult | null {
  let result: SearchResult | null = null;

  traverse(root, ({ frame, isLeaf }) => {
    // Early exit simulation: once found, skip remaining visitors
    if (result !== null) return;

    if (frame.node.id === id) {
      result = {
        node: frame.node,
        path: frame.pathSegments.join("/"),
        depth: frame.depth,
        parentId: frame.parentId,
        isLeaf,
      };
    }
  });

  return result;
}
