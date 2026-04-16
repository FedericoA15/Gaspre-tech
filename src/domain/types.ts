/**
 * Core domain types for the hierarchical category tree.
 */

export interface Category {
  id: number;
  name: string;
  active: boolean;
  subcategories: Category[];
}

/**
 * Result returned by findCategoryById.
 * null is returned when the category is not found.
 */
export interface SearchResult {
  node: Category;
  path: string;
  depth: number;
  parentId: number | null;
  isLeaf: boolean;
}

/**
 * Anomaly detected during structure analysis.
 */
export interface Anomaly {
  code: AnomalyCode;
  id?: number;
  partialPath?: string;
  detail: string;
}

export type AnomalyCode =
  | "INVALID_NODE"
  | "INVALID_ID"
  | "DUPLICATE_ID"
  | "INVALID_NAME"
  | "INVALID_SUBCATEGORIES"
  | "NULL_CHILD"
  | "CYCLE_DETECTED";

/**
 * Full analysis report returned by analyzeStructure.
 */
export interface AnalysisReport {
  activeLeafPaths: string[];
  totalValidNodes: number;
  activeNodes: number;
  inactiveNodes: number;
  maxDepth: number;
  anomalies: Anomaly[];
}

/**
 * Result returned by moveCategory.
 */
export interface MoveResult {
  tree: Category;
}
