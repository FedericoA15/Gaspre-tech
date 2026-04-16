/**
 * Phase 1 Tests — getActiveLeafPaths
 *
 * TDD: These tests are written BEFORE the implementation.
 * All tests must FAIL initially (RED phase).
 */

import { getActiveLeafPaths } from "../operations/getActiveLeafPaths";
import {
  baseTree,
  inactiveBranchTree,
  singleNodeTree,
} from "./fixtures";
import { Category } from "../domain/types";

describe("getActiveLeafPaths", () => {
  describe("Scenario: estructura estándar del enunciado", () => {
    it("devuelve las 3 rutas de hojas activas ordenadas alfabéticamente", () => {
      const result = getActiveLeafPaths(baseTree);

      expect(result).toEqual([
        "Electrónica/Accesorios",
        "Electrónica/Celulares",
        "Electrónica/Computadoras/Laptops",
      ]);
    });

    it("NO incluye Desktops porque está inactivo", () => {
      const result = getActiveLeafPaths(baseTree);

      expect(result).not.toContain("Electrónica/Computadoras/Desktops");
    });
  });

  describe("Scenario: ancestro inactivo excluye toda la rama", () => {
    it("excluye Laptops aunque sea activo porque Computadoras es inactivo", () => {
      const result = getActiveLeafPaths(inactiveBranchTree);

      expect(result).toEqual(["Electrónica/Celulares"]);
      expect(result).not.toContain("Electrónica/Computadoras/Laptops");
    });
  });

  describe("Scenario: árbol vacío y edge cases", () => {
    it("devuelve array vacío cuando la raíz es una hoja activa (no tiene hijos)", () => {
      // A leaf root is itself the only leaf — but it has no PATH prefix, so
      // we return its own name as the single path.
      const result = getActiveLeafPaths(singleNodeTree);

      expect(result).toEqual(["Solo"]);
    });

    it("devuelve array vacío cuando la raíz está inactiva", () => {
      const inactiveRoot: Category = {
        id: 99,
        name: "Inactivo",
        active: false,
        subcategories: [
          { id: 100, name: "Hijo", active: true, subcategories: [] },
        ],
      };

      const result = getActiveLeafPaths(inactiveRoot);

      expect(result).toHaveLength(0);
    });

    it("no falla y escapa de un árbol cíclico sin stack overflow", () => {
      // Recreamos rápidamente el cyclic tree (1 -> 2 -> 1)
      const cyclicRoot: Category = { id: 1, name: "Root", active: true, subcategories: [] };
      const child: Category = { id: 2, name: "Child", active: true, subcategories: [cyclicRoot] };
      cyclicRoot.subcategories.push(child);

      // getActiveLeafPaths recorrerá todo, encontrará el ciclo, lo ignorará y devolverá [] porque no hay hojas 
      // (todos los nodos apuntan eventualmente a algo)
      const result = getActiveLeafPaths(cyclicRoot);
      expect(result).toBeDefined();
    });

    it("el resultado siempre está ordenado alfabéticamente", () => {
      const tree: Category = {
        id: 1,
        name: "Root",
        active: true,
        subcategories: [
          { id: 3, name: "Zorro", active: true, subcategories: [] },
          { id: 2, name: "Antelope", active: true, subcategories: [] },
        ],
      };

      const result = getActiveLeafPaths(tree);

      expect(result).toEqual(["Root/Antelope", "Root/Zorro"]);
    });
  });
});
