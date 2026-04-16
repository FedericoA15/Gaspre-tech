/**
 * validateNode — detects anomalies in a single raw node.
 *
 * Receives an unknown value (since data from external integrations may be anything)
 * and returns an array of Anomaly objects describing what's wrong.
 *
 * Returns [] if the node is fully valid.
 */

import { Anomaly } from "../domain/types";

export function validateNode(
  raw: unknown,
  partialPath: string,
  seenIds: Set<number>,
): Anomaly[] {
  const anomalies: Anomaly[] = [];

  // NULL_CHILD
  if (raw === null || raw === undefined) {
    anomalies.push({
      code: "NULL_CHILD",
      partialPath,
      detail: "Node is null or undefined",
    });
    return anomalies; // can't inspect further
  }

  // INVALID_NODE — not an object
  if (typeof raw !== "object" || Array.isArray(raw)) {
    anomalies.push({
      code: "INVALID_NODE",
      partialPath,
      detail: `Expected object, got ${typeof raw}`,
    });
    return anomalies;
  }

  const node = raw as Record<string, unknown>;

  // INVALID_ID — id is missing or not a number
  const id = node["id"];
  if (typeof id !== "number" || !Number.isFinite(id)) {
    anomalies.push({
      code: "INVALID_ID",
      partialPath,
      detail: `Invalid id: ${String(id)}`,
    });
  } else {
    // DUPLICATE_ID
    if (seenIds.has(id)) {
      anomalies.push({
        code: "DUPLICATE_ID",
        id,
        partialPath,
        detail: `Duplicate id: ${id}`,
      });
    } else {
      seenIds.add(id);
    }
  }

  // INVALID_NAME — name is missing, not a string, or blank/whitespace only
  const name = node["name"];
  if (typeof name !== "string" || name.trim() === "") {
    anomalies.push({
      code: "INVALID_NAME",
      id: typeof id === "number" ? id : undefined,
      partialPath,
      detail: `Invalid name: ${String(name)}`,
    });
  }

  // INVALID_SUBCATEGORIES — subcategories exists but is not an array
  const subcategories = node["subcategories"];
  if (subcategories !== undefined && !Array.isArray(subcategories)) {
    anomalies.push({
      code: "INVALID_SUBCATEGORIES",
      id: typeof id === "number" ? id : undefined,
      partialPath,
      detail: `subcategories must be an array, got ${typeof subcategories}`,
    });
  }

  return anomalies;
}
