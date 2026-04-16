/**
 * Phase 3 Tests — analyzeStructure
 * TDD: Written BEFORE the analyzeStructure implementation (RED phase).
 */

import { analyzeStructure } from "../operations/analyzeStructure";
import {
  baseTree,
  invalidNodesTree,
  duplicateIdTree,
  buildCyclicTree,
} from "./fixtures";
import { Category } from "../domain/types";

describe("analyzeStructure", () => {
  describe("Scenario: estructura completamente válida", () => {
    it("no reporta anomalías para el árbol base", () => {
      const report = analyzeStructure(baseTree);

      expect(report.anomalies).toHaveLength(0);
    });

    it("cuenta correctamente nodos activos e inactivos", () => {
      // baseTree: 6 nodes total
      // Active: Electrónica(1), Computadoras(2), Celulares(3), Accesorios(4), Laptops(5) = 5
      // Inactive: Desktops(6) = 1
      const report = analyzeStructure(baseTree);

      expect(report.totalValidNodes).toBe(6);
      expect(report.activeNodes).toBe(5);
      expect(report.inactiveNodes).toBe(1);
    });

    it("calcula la profundidad máxima correctamente", () => {
      // Laptops is at depth 2 (root=0, Computadoras=1, Laptops=2)
      const report = analyzeStructure(baseTree);

      expect(report.maxDepth).toBe(2);
    });

    it("incluye las rutas de hojas activas", () => {
      const report = analyzeStructure(baseTree);

      expect(report.activeLeafPaths).toEqual([
        "Electrónica/Accesorios",
        "Electrónica/Celulares",
        "Electrónica/Computadoras/Laptops",
      ]);
    });
  });

  describe("Scenario: nodo null en subcategories", () => {
    it("reporta NULL_CHILD sin romper el procesamiento", () => {
      const report = analyzeStructure(invalidNodesTree);

      const nullChildAnomaly = report.anomalies.find(
        (a) => a.code === "NULL_CHILD",
      );
      expect(nullChildAnomaly).toBeDefined();
    });

    it("sigue procesando nodos válidos después del null", () => {
      const report = analyzeStructure(invalidNodesTree);

      // "Valid" node (id=2) should still be counted
      expect(report.totalValidNodes).toBeGreaterThan(0);
    });
  });

  describe("Scenario: IDs duplicados", () => {
    it("reporta DUPLICATE_ID para el id repetido", () => {
      const report = analyzeStructure(duplicateIdTree);

      const dupAnomaly = report.anomalies.find(
        (a) => a.code === "DUPLICATE_ID",
      );
      expect(dupAnomaly).toBeDefined();
      expect(dupAnomaly!.id).toBe(2);
    });
  });

  describe("Scenario: ciclo en el árbol", () => {
    it("detecta el ciclo y reporta CYCLE_DETECTED sin loop infinito", () => {
      const cyclicTree = buildCyclicTree();
      const report = analyzeStructure(cyclicTree);

      const cycleAnomaly = report.anomalies.find(
        (a) => a.code === "CYCLE_DETECTED",
      );
      expect(cycleAnomaly).toBeDefined();
    });

    it("no falla ni entra en loop infinito con un árbol cíclico", () => {
      const cyclicTree = buildCyclicTree();

      // If this completes in time, cycle detection worked
      expect(() => analyzeStructure(cyclicTree)).not.toThrow();
    });
  });

  describe("Scenario: nombre inválido", () => {
    it("reporta INVALID_NAME para nodos con nombre vacío", () => {
      const report = analyzeStructure(invalidNodesTree);

      const nameAnomaly = report.anomalies.find(
        (a) => a.code === "INVALID_NAME",
      );
      expect(nameAnomaly).toBeDefined();
    });
  });

  describe("Scenario: tipos de datos completamente inválidos", () => {
    it("reporta INVALID_NODE si un nodo es un array (no objeto)", () => {
      // simulate bad data injected into subcategories
      const badTree = {
        id: 1, name: "Root", active: true,
        subcategories: [
          [], // <- El array será tomado como categoría y lanzará INVALID_NODE.
          "string node" // <- Literal
        ]
      } as unknown as Category;

      const report = analyzeStructure(badTree);
      
      const nodeAnomalies = report.anomalies.filter(a => a.code === "INVALID_NODE");
      expect(nodeAnomalies.length).toBe(2);
    });

    it("reporta INVALID_ID si el ID falta o no es numérico", () => {
      const badTree = {
        id: "texto no id", name: "Root", active: true, subcategories: []
      } as unknown as Category;

      const report = analyzeStructure(badTree);
      expect(report.anomalies.find(a => a.code === "INVALID_ID")).toBeDefined();
    });

    it("reporta INVALID_SUBCATEGORIES si no es un array", () => {
      const badTree = {
        id: 1, name: "Root", active: true, subcategories: "estaría bueno que sea un array pero no"
      } as unknown as Category;

      const report = analyzeStructure(badTree);
      expect(report.anomalies.find(a => a.code === "INVALID_SUBCATEGORIES")).toBeDefined();
    });

    it("reporta INVALID_NAME con id undefined si el id además no era numérico (cobertura dual)", () => {
      const veryBadTree = {
        id: "no-num", name: "", active: true, subcategories: "texto en vez de array"
      } as unknown as Category;

      const report = analyzeStructure(veryBadTree);
      const invalidName = report.anomalies.find(a => a.code === "INVALID_NAME");
      const invalidSubs = report.anomalies.find(a => a.code === "INVALID_SUBCATEGORIES");
      
      expect(invalidName?.id).toBeUndefined();
      expect(invalidSubs?.id).toBeUndefined();
    });
  });

  describe("Edge cases", () => {
    it("árbol con un root primitivo", () => {
      const rootStr = "soy un string malicioso" as unknown as Category;
      const report = analyzeStructure(rootStr);
      expect(report.totalValidNodes).toBe(0);
      expect(report.anomalies.find(a => a.code === "INVALID_NODE")).toBeDefined();
    });
    
    it("árbol de un solo nodo inactivo — 0 activos, 1 inactivo", () => {
      const tree: Category = {
        id: 1, name: "Solo", active: false, subcategories: [],
      };
      const report = analyzeStructure(tree);

      expect(report.activeNodes).toBe(0);
      expect(report.inactiveNodes).toBe(1);
      expect(report.maxDepth).toBe(0);
    });

    it("ignora nodos de subcategories que por error externo llegan como null/undefined", () => {
      const tree = { 
        id: 1, name: "Root", active: true, 
        subcategories: [null, undefined] 
      } as unknown as Category;
      
      const report = analyzeStructure(tree);
      expect(report.totalValidNodes).toBe(1);
      expect(report.anomalies.length).toBe(2); // validateNode throws INVALID_NODE for each nullable element.
    });
  });
});
