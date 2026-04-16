/**
 * Phase 4 Tests — moveCategory
 * TDD: Written BEFORE implementation (RED phase).
 */

import { moveCategory } from "../operations/moveCategory";
import { baseTree } from "./fixtures";
import { Category } from "../domain/types";

describe("moveCategory", () => {
  describe("Scenario: movimiento válido", () => {
    it("mueve Accesorios (id=4) a Computadoras (id=2)", () => {
      const result = moveCategory(baseTree, 4, 2);

      // Accesorios should now be in Computadoras.subcategories
      const computadoras = result.tree.subcategories.find((n) => n.id === 2);
      expect(computadoras).toBeDefined();

      const accesorios = computadoras!.subcategories.find((n) => n.id === 4);
      expect(accesorios).toBeDefined();
      expect(accesorios!.name).toBe("Accesorios");
    });

    it("el nodo movido queda al FINAL de subcategories del nuevo padre", () => {
      const result = moveCategory(baseTree, 4, 2);

      const computadoras = result.tree.subcategories.find((n) => n.id === 2)!;
      const lastChild =
        computadoras.subcategories[computadoras.subcategories.length - 1];

      expect(lastChild.id).toBe(4);
    });

    it("el árbol original NO se muta", () => {
      const originalSubcategoriesCount =
        baseTree.subcategories[0].subcategories.length; // Computadoras: 2

      moveCategory(baseTree, 4, 2);

      expect(baseTree.subcategories[0].subcategories.length).toBe(
        originalSubcategoriesCount,
      );
    });

    it("el nodo fuente desaparece de su padre original", () => {
      const result = moveCategory(baseTree, 4, 2);

      // Accesorios (4) should no longer be in root's direct children
      const rootChildren = result.tree.subcategories;
      const stillInRoot = rootChildren.find((n) => n.id === 4);
      expect(stillInRoot).toBeUndefined();
    });
  });

  describe("Scenario: mover la raíz", () => {
    it("lanza Error al intentar mover la raíz", () => {
      expect(() => moveCategory(baseTree, 1, 2)).toThrow();
    });

    it("el mensaje de error menciona que no se puede mover la raíz", () => {
      expect(() => moveCategory(baseTree, 1, 2)).toThrow(/root|raíz/i);
    });
  });

  describe("Scenario: mover nodo debajo de su propio descendiente", () => {
    it("lanza Error al mover Electrónica (1) debajo de Computadoras (2)", () => {
      // 2 is a descendant of 1 — moving 1 under 2 would create a cycle
      expect(() => moveCategory(baseTree, 1, 2)).toThrow();
    });

    it("lanza Error al mover un nodo debajo de su nieto", () => {
      const tree: Category = {
        id: 1, name: "Root", active: true,
        subcategories: [{
          id: 2, name: "Child", active: true,
          subcategories: [{
            id: 3, name: "GrandChild", active: true,
            subcategories: [], // se usa en test original
          }],
        }],
      };

      expect(() => moveCategory(tree, 2, 3)).toThrow(/descendant|descendiente/i);
    });

    it("evalúa sub-árbol cíclico al validar descendencia sin loop infinito", () => {
      // Tree: 1 -> [2, 3]  y  2 -> [4] -> [2] (ciclo en hijo)
      const tree: Category = { id: 1, name: "Root", active: true, subcategories: [] };
      const child2: Category = { id: 2, name: "Child2", active: true, subcategories: [] };
      const child3: Category = { id: 3, name: "Child3", active: true, subcategories: [] };
      const grand4: Category = { id: 4, name: "Grand4", active: true, subcategories: [child2] }; // ciclo 4->2->4...
      child2.subcategories.push(grand4);
      tree.subcategories.push(child2, child3);

      // Mover 2 a 3 obliga a isDescendant evaluar todo el subárbol cíclico de 2 a ver si llega a 3 (que no llega)
      // Como 3 NO es descendiente de 2, pero 2 busca entre [4, 2], probará cortar loops infinitos
      expect(() => moveCategory(tree, 2, 3)).not.toThrow(/descendant/i); 
      // isDescendant no falla, entonces prosigue, y como todo es "valido" intentará clonar.
      // Acá no nos importa si tira error de otro tipo o si clona (estructedClone puede fallar en nodos con referencias circulares fuertes dependiende de v8), 
      // lo importante es que `isDescendant` haya completado.
    });
  });

  describe("Scenario: padre destino inexistente", () => {
    it("lanza Error cuando el nuevo padre no existe en el árbol", () => {
      expect(() => moveCategory(baseTree, 3, 999)).toThrow();
    });

    it("el mensaje de error menciona que el padre no fue encontrado", () => {
      expect(() => moveCategory(baseTree, 3, 999)).toThrow(/parent|padre|not found|encontrado/i);
    });
  });

  describe("Scenario: nodo fuente inexistente", () => {
    it("lanza Error cuando el nodo a mover no existe", () => {
      expect(() => moveCategory(baseTree, 999, 2)).toThrow();
    });
  });

  describe("Edge cases", () => {
    it("mover un nodo al mismo padre no produce duplicados", () => {
      // Move Celulares (3) to its current parent Electrónica (1) — noop-like
      const result = moveCategory(baseTree, 3, 1);
      const rootChildren = result.tree.subcategories;

      const celularesInstances = rootChildren.filter((n) => n.id === 3);
      expect(celularesInstances).toHaveLength(1);
    });

    it("ignora ramas cíclicas preexistentes (no entra en loop infinito al buscar padres)", () => {
      const cyclicRoot: Category = { id: 1, name: "Root", active: true, subcategories: [] };
      const child: Category = { id: 2, name: "Child", active: true, subcategories: [cyclicRoot] };
      cyclicRoot.subcategories.push(child);

      // Tratamos de buscar un padre que no existe para forzar a que recorra TODO el ciclo
      expect(() => moveCategory(cyclicRoot, 2, 999)).toThrow(/not found|encontrado/i);
    });
  });
});
