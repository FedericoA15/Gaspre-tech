/**
 * Phase 2 Tests — findCategoryById
 * TDD: Written BEFORE implementation (RED phase).
 */

import { findCategoryById } from "../operations/findCategoryById";
import { baseTree, singleNodeTree } from "./fixtures";
import { Category } from "../domain/types";

describe("findCategoryById", () => {
  describe("Scenario: búsqueda exitosa – nodo hoja", () => {
    it("encuentra Laptops (id=5) y retorna metadata correcta", () => {
      const result = findCategoryById(baseTree, 5);

      expect(result).not.toBeNull();
      expect(result!.node.id).toBe(5);
      expect(result!.node.name).toBe("Laptops");
      expect(result!.path).toBe("Electrónica/Computadoras/Laptops");
      expect(result!.depth).toBe(2);
      expect(result!.parentId).toBe(2);
      expect(result!.isLeaf).toBe(true);
    });
  });

  describe("Scenario: búsqueda exitosa – nodo intermedio", () => {
    it("encuentra Computadoras (id=2) y retorna isLeaf: false", () => {
      const result = findCategoryById(baseTree, 2);

      expect(result).not.toBeNull();
      expect(result!.node.id).toBe(2);
      expect(result!.path).toBe("Electrónica/Computadoras");
      expect(result!.depth).toBe(1);
      expect(result!.parentId).toBe(1);
      expect(result!.isLeaf).toBe(false);
    });

    it("encuentra la raíz (id=1) con depth=0 y parentId=null", () => {
      const result = findCategoryById(baseTree, 1);

      expect(result).not.toBeNull();
      expect(result!.depth).toBe(0);
      expect(result!.parentId).toBeNull();
      expect(result!.path).toBe("Electrónica");
    });
  });

  describe("Scenario: ID no encontrado", () => {
    it("retorna null cuando el ID no existe", () => {
      const result = findCategoryById(baseTree, 999);

      expect(result).toBeNull();
    });

    it("retorna null en un árbol de un solo nodo con ID diferente", () => {
      const result = findCategoryById(singleNodeTree, 999);

      expect(result).toBeNull();
    });
  });

  describe("Scenario: nodo hoja sin subcategories", () => {
    it("un nodo raíz sin hijos es una hoja (isLeaf: true)", () => {
      const result = findCategoryById(singleNodeTree, 1);

      expect(result).not.toBeNull();
      expect(result!.isLeaf).toBe(true);
      expect(result!.depth).toBe(0);
      expect(result!.parentId).toBeNull();
    });
  });

  describe("Edge cases", () => {
    it("encuentra nodos en cualquier nivel de profundidad", () => {
      const deepTree: Category = {
        id: 1, name: "L0", active: true,
        subcategories: [{
          id: 2, name: "L1", active: true,
          subcategories: [{
            id: 3, name: "L2", active: true,
            subcategories: [{
              id: 4, name: "L3", active: true,
              subcategories: [],
            }],
          }],
        }],
      };

      const result = findCategoryById(deepTree, 4);

      expect(result).not.toBeNull();
      expect(result!.depth).toBe(3);
      expect(result!.path).toBe("L0/L1/L2/L3");
      expect(result!.parentId).toBe(3);
    });

    it("navega de manera segura en un árbol con ciclos sin quedar en bucle infinito", () => {
      const cyclicRoot: Category = { id: 1, name: "Root", active: true, subcategories: [] };
      const child: Category = { id: 2, name: "Child", active: true, subcategories: [cyclicRoot] };
      cyclicRoot.subcategories.push(child);

      // Buscar un nodo inexistente obliga a recorrer TODO el árbol, probando la detección de ciclos central
      const result = findCategoryById(cyclicRoot, 999);
      
      expect(result).toBeNull();
    });

    it("salta con seguridad elementos null o undefined incrustados en subcategories", () => {
      const tree = { 
        id: 1, name: "Root", active: true, 
        subcategories: [null, undefined] 
      } as unknown as Category;

      // force finding nonexistent ID so it iterates all children
      const result = findCategoryById(tree, 999);
      expect(result).toBeNull();
    });
  });
});
