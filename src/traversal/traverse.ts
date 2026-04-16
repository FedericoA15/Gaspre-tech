/**
 * Generic DFS iterative traversal engine.
 *
 * Complexity: O(n) time, O(d) space where d = max depth of the tree.
 * No recursion — uses an explicit stack to avoid call stack overflow
 * on deeply nested structures.
 *
 * Cycle detection: maintains a Set of IDs in the CURRENT path (ancestors).
 * This correctly detects circular references without blocking valid trees
 * where the same node ID cannot appear in two different branches at the same time.
 */

import { Category } from "../domain/types";

export interface TraversalFrame {
  node: Category;
  parentId: number | null;
  depth: number;
  pathSegments: string[];
}

export interface TraversalContext {
  frame: TraversalFrame;
  /** IDs of all ancestors in the current path — read-only during visit */
  ancestors: ReadonlySet<number>;
  isLeaf: boolean;
}

export type Visitor = (ctx: TraversalContext) => void;

/**
 * Traverses the category tree using an iterative DFS with cycle detection.
 *
 * @param root    - Root category node
 * @param visitor - Callback invoked for each valid node
 *
 * Nodes that cause a cycle (their ID is already in the ancestors path)
 * are NOT visited — the caller receives no callback for them.
 * It is the responsibility of analyzeStructure to detect and report cycles
 * by inspecting the ancestors set before or after calling traverse.
 */
export function traverse(root: Category, visitor: Visitor): void {
  // Stack entries: [frame, ancestors snapshot for this path]
  type StackEntry = { frame: TraversalFrame; ancestors: Set<number> };

  const stack: StackEntry[] = [
    {
      frame: {
        node: root,
        parentId: null,
        depth: 0,
        pathSegments: [root.name],
      },
      ancestors: new Set<number>(),
    },
  ];

  while (stack.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const { frame, ancestors } = stack.pop()!;
    const { node } = frame;

    // Cycle detection: if this node's ID is already in the path, skip it
    if (ancestors.has(node.id)) {
      continue;
    }

    const isLeaf =
      !Array.isArray(node.subcategories) || node.subcategories.length === 0;

    visitor({ frame, ancestors, isLeaf });

    if (Array.isArray(node.subcategories)) {
      // Push children in REVERSE order so leftmost child is processed first
      const childAncestors = new Set(ancestors);
      childAncestors.add(node.id);

      for (let i = node.subcategories.length - 1; i >= 0; i--) {
        const child = node.subcategories[i];
        if (child == null) continue; // null/undefined children skipped here

        stack.push({
          frame: {
            node: child,
            parentId: node.id,
            depth: frame.depth + 1,
            pathSegments: [...frame.pathSegments, child.name],
          },
          ancestors: childAncestors,
        });
      }
    }
  }
}
