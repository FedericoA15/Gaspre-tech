/**
 * Phase 4 — moveCategory
 *
 * Moves a category node to a new parent within the tree.
 * IMMUTABLE: returns a new tree, does NOT mutate the original.
 *
 * Preconditions (all throw Error if violated):
 * 1. nodeId must exist in the tree
 * 2. nodeId must NOT be the root
 * 3. newParentId must exist in the tree
 * 4. newParentId must NOT be a descendant of nodeId (circular move)
 *
 * The moved node is appended to the END of newParent.subcategories.
 *
 * Complexity: O(n) for finding nodes, O(n) for cloning.
 * Space: O(n) for the deep clone.
 *
 * Immutability: uses structuredClone() (Node 18+). Since we validate
 * the tree has no cycles before cloning (done implicitly by findCategoryById
 * succeeding on a valid tree), this is safe.
 */

import { Category, MoveResult } from "../domain/types";

// ─── Internal helpers ──────────────────────────────────────────────────────

interface NodeWithParent {
  node: Category;
  parent: Category | null;
}

/**
 * Finds a node by ID and returns it along with its parent.
 * Returns null if not found.
 */
function findWithParent(
  root: Category,
  id: number,
): NodeWithParent | null {
  const stack: Array<{ node: Category; parent: Category | null }> = [
    { node: root, parent: null },
  ];
  const visited = new Set<number>();

  while (stack.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const { node, parent } = stack.pop()!;

    if (visited.has(node.id)) continue;
    visited.add(node.id);

    if (node.id === id) return { node, parent };

    for (let i = node.subcategories.length - 1; i >= 0; i--) {
      const child = node.subcategories[i];
      if (child != null) {
        stack.push({ node: child, parent: node });
      }
    }
  }

  return null;
}

/**
 * Returns true if `potentialDescendantId` is a descendant of `startNode`
 * (or equals nodeId).
 */
function isDescendant(
  startNode: Category,
  potentialDescendantId: number,
): boolean {
  // BFS/DFS within the subtree of startNode
  const stack: Category[] = [startNode];
  const visited = new Set<number>();

  while (stack.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const node = stack.pop()!;
    if (visited.has(node.id)) continue;
    visited.add(node.id);

    if (node.id === potentialDescendantId) return true;

    for (const child of node.subcategories) {
      if (child != null) stack.push(child);
    }
  }

  return false;
}

// ─── Public API ────────────────────────────────────────────────────────────

export function moveCategory(
  root: Category,
  nodeId: number,
  newParentId: number,
): MoveResult {
  // Precondition 1: nodeId must exist
  const sourceFound = findWithParent(root, nodeId);
  if (!sourceFound) {
    throw new Error(`Node with id ${nodeId} not found in the tree`);
  }

  // Precondition 2: cannot move the root
  if (sourceFound.parent === null) {
    throw new Error(
      `Cannot move the root node (id=${nodeId}). The root has no parent.`,
    );
  }

  // Precondition 3: newParentId must exist
  const targetFound = findWithParent(root, newParentId);
  if (!targetFound) {
    throw new Error(
      `New parent with id ${newParentId} not found in the tree`,
    );
  }

  // Precondition 4: newParentId must NOT be a descendant of nodeId
  if (isDescendant(sourceFound.node, newParentId)) {
    throw new Error(
      `Cannot move node ${nodeId} under its own descendant (id=${newParentId}). This would create a cycle.`,
    );
  }

  // Clone the tree to preserve immutability
  const clonedRoot = structuredClone(root);

  // Find source and its parent in the CLONED tree
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const clonedSource = findWithParent(clonedRoot, nodeId)!;
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const clonedSourceParent = clonedSource.parent!;

  // Find target parent in the CLONED tree
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const clonedTarget = findWithParent(clonedRoot, newParentId)!;

  // Detach from current parent
  clonedSourceParent.subcategories = clonedSourceParent.subcategories.filter(
    (child) => child.id !== nodeId,
  );

  // Attach to new parent (at the end)
  clonedTarget.node.subcategories.push(clonedSource.node);

  return { tree: clonedRoot };
}
