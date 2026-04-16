/**
 * Shared test fixtures for all phases.
 * Contains the base example from the technical spec + edge-case variants.
 */

import { Category } from "../domain/types";

/**
 * Base tree from the exercise spec.
 * Electrónica
 *   ├── Computadoras (active)
 *   │   ├── Laptops (active, leaf)
 *   │   └── Desktops (inactive, leaf)
 *   ├── Celulares (active, leaf)
 *   └── Accesorios (active, leaf)
 */
export const baseTree: Category = {
  id: 1,
  name: "Electrónica",
  active: true,
  subcategories: [
    {
      id: 2,
      name: "Computadoras",
      active: true,
      subcategories: [
        { id: 5, name: "Laptops", active: true, subcategories: [] },
        { id: 6, name: "Desktops", active: false, subcategories: [] },
      ],
    },
    { id: 3, name: "Celulares", active: true, subcategories: [] },
    { id: 4, name: "Accesorios", active: true, subcategories: [] },
  ],
};

/**
 * Tree with an inactive intermediate node.
 * All children of "Computadoras" (inactive) should be excluded.
 */
export const inactiveBranchTree: Category = {
  id: 1,
  name: "Electrónica",
  active: true,
  subcategories: [
    {
      id: 2,
      name: "Computadoras",
      active: false, // inactive — entire branch excluded
      subcategories: [
        { id: 5, name: "Laptops", active: true, subcategories: [] },
      ],
    },
    { id: 3, name: "Celulares", active: true, subcategories: [] },
  ],
};

/**
 * Tree with a circular reference (cycle).
 * Node 2 references back to node 1 (its ancestor) in memory.
 */
export function buildCyclicTree(): Category {
  const root: Category = {
    id: 1,
    name: "Root",
    active: true,
    subcategories: [],
  };
  const child: Category = {
    id: 2,
    name: "Child",
    active: true,
    subcategories: [root], // ← cycle: child points back to root
  };
  root.subcategories = [child];
  return root;
}

/**
 * Tree with invalid/null nodes for Phase 3 testing.
 */
export const invalidNodesTree: Category = {
  id: 1,
  name: "Root",
  active: true,
  subcategories: [
    { id: 2, name: "Valid", active: true, subcategories: [] },
    null as unknown as Category, // NULL_CHILD
    { id: 3, name: "", active: true, subcategories: [] }, // INVALID_NAME
  ],
};

/**
 * Tree with duplicate IDs for Phase 3 testing.
 */
export const duplicateIdTree: Category = {
  id: 1,
  name: "Root",
  active: true,
  subcategories: [
    { id: 2, name: "First", active: true, subcategories: [] },
    { id: 2, name: "Duplicate", active: true, subcategories: [] }, // DUPLICATE_ID
  ],
};

/**
 * A single-node tree (root only, no children).
 */
export const singleNodeTree: Category = {
  id: 1,
  name: "Solo",
  active: true,
  subcategories: [],
};
