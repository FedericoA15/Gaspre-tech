/**
 * Phase 3 — analyzeStructure
 *
 * Analyzes a category tree and returns a comprehensive report.
 * NEVER throws — all anomalies are captured and returned in the report.
 *
 * Complexity: O(n) traversal.
 * Space: O(n) for the seenIds Set + O(d) for the stack.
 *
 * Cycle mitigation: uses an ancestors Set (IDs in current path) per the design.
 * When a cycle is detected (ID already in ancestors), a CYCLE_DETECTED anomaly
 * is added and traversal stops on that branch — no infinite loop.
 *
 * Deep tree mitigation: iterative DFS with explicit stack avoids call-stack overflow.
 */

import { Category, AnalysisReport, Anomaly } from "../domain/types";
import { validateNode } from "../validation/validateNode";
import { getActiveLeafPaths } from "./getActiveLeafPaths";

interface AnalysisFrame {
  raw: unknown;
  parentId: number | null;
  depth: number;
  pathSegments: string[];
  ancestors: Set<number>;
}

export function analyzeStructure(root: Category): AnalysisReport {
  const anomalies: Anomaly[] = [];
  const seenIds = new Set<number>();

  let totalValidNodes = 0;
  let activeNodes = 0;
  let inactiveNodes = 0;
  let maxDepth = 0;

  const stack: AnalysisFrame[] = [
    {
      raw: root,
      parentId: null,
      depth: 0,
      pathSegments: [typeof root === "object" && root !== null ? (root).name : "?"],
      ancestors: new Set<number>(),
    },
  ];

  while (stack.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const { raw, depth, pathSegments, ancestors } = stack.pop()!;

    // Validate the node structurally
    const nodeAnomalies = validateNode(raw, pathSegments.join("/"), seenIds);
    anomalies.push(...nodeAnomalies);

    // If node is null, undefined, or not an object — can't traverse further
    if (raw === null || raw === undefined || typeof raw !== "object") {
      continue;
    }

    const node = raw as Category;

    // Cycle detection — check BEFORE visiting this node's children
    if (ancestors.has(node.id)) {
      anomalies.push({
        code: "CYCLE_DETECTED",
        id: node.id,
        partialPath: pathSegments.join("/"),
        detail: `Cycle detected: node ${node.id} (${node.name}) is already in the current path`,
      });
      continue; // stop traversal on this branch
    }

    // Count this as a valid node (has id + name at minimum)
    totalValidNodes++;
    maxDepth = Math.max(maxDepth, depth);

    if (node.active) {
      activeNodes++;
    } else {
      inactiveNodes++;
    }

    // Push children onto the stack
    if (Array.isArray(node.subcategories)) {
      const childAncestors = new Set(ancestors);
      childAncestors.add(node.id);

      for (let i = node.subcategories.length - 1; i >= 0; i--) {
        const child = node.subcategories[i];
        const childName =
          child !== null &&
          child !== undefined &&
          typeof child === "object" &&
          "name" in child
            ? String(child.name)
            : "?";

        stack.push({
          raw: child,
          parentId: node.id,
          depth: depth + 1,
          pathSegments: [...pathSegments, childName],
          ancestors: childAncestors,
        });
      }
    }
  }

  // Reuse getActiveLeafPaths for the active leaf paths (it has its own cycle detection)
  const activeLeafPaths: string[] = getActiveLeafPaths(root);

  return {
    activeLeafPaths,
    totalValidNodes,
    activeNodes,
    inactiveNodes,
    maxDepth,
    anomalies,
  };
}
