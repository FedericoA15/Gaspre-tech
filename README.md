# Gaspre-tech: Hierarchical Category System

Este proyecto resuelve el desafío técnico de gestión de una estructura jerárquica de categorías (árbol), implementando funcionalidades de recorrido, búsqueda, análisis de integridad y mutación inmutable.

## 🏗️ Arquitectura y Diseño

Se optó por una arquitectura de **Dominio Puro**, separando la lógica de negocio de la infraestructura. El diseño se divide en cuatro capas lógicas:

1.  **Domain (`src/domain`):** Definición de contratos e interfaces. Sin lógica, solo tipos scouts que guían el desarrollo.
2.  **Traversal (`src/traversal`):** El "corazón" del sistema. Un motor de búsqueda DFS (Depth-First Search) compartido.
3.  **Operations (`src/operations`):** Casos de uso específicos (Fases 1 a 4).
4.  **Validation (`src/validation`):** Lógica de sanitización para datos crudos o externos.

### Decisiones Técnicas Clave

*   **Iterative DFS vs Recursion:** Se implementó un motor de búsqueda **iterativo** usando un stack explícito.
    *   *¿Por qué?* En sistemas con jerarquías profundas, la recursión puede provocar un `Stack Overflow`. El enfoque iterativo es más seguro y predecible en entornos de producción.
*   **Detección de Ciclos por Path:** El sistema detecta referencias circulares manteniendo un `Set` de IDs del camino actual (*ancestors*). 
    *   *Diferencia:* No se usa un Set global para no bloquear nodos legítimos que puedan aparecer en distintas ramas, garantizando la integridad sin falsos positivos.
*   **Inmutabilidad (Phase 4):** Para la operación `moveCategory`, se utiliza `structuredClone()` (Node.js 18+). 
    *   *Beneficio:* Aseguramos que el estado anterior del sistema permanezca intacto, facilitando el debugging y permitiendo el seguimiento de cambios (*time-travel debugging* o *state snapshots*).
*   **Non-Throwing Queries:** Las operaciones de consulta (`getActiveLeafPaths`, `analyzeStructure`) nunca lanzan excepciones; en su lugar, devuelven estados vacíos o reportes de anomalías. Solo las mutaciones inválidas lanzan errores explícitamente.

### 🛡️ Resiliencia y Manejo de Errores
El sistema fue diseñado asumiendo que los payloads entrantes pueden estar corruptos. Las respuestas a los escenarios más agresivos son manejadas elegantemente:

**Escenario 1: Referencia Circular (Loops de Memoria)**
```text
Root
 └── Computadoras
      └── Laptops
           └── Computadoras (¡Apunta al padre de nuevo!)
```
*Reacción:* El motor consulta el `Ancestors Set` interno. Al ver que `Computadoras` ya integra el árbol subyacente de la iteración actual, corta la rama y emite un código `CYCLE_DETECTED`, **sin crashear el servidor**.

**Escenario 2: Nodos o Tipos Extraños (Nulls/Arrays)**
```text
Root
 └── [ null, undefined, { name: "Roto", id: "no-valido" } ]
```
*Reacción:* El DFS los detecta, salta los nulos transparentemente, recolecta las anomalías tipificadas (`NULL_CHILD`, `INVALID_ID`) en la Fase 3, y procesa el 100% de los nodos a su alrededor que sí son útiles.

### 🧠 Bóvedas Documentales (`.atl/` y `Obsidian/`)
Junto al código fuente, notarás un directorio `.atl/`. En lugar de utilizar LLMs como simples asintentes, todo el marco metodológico se diseñó sobre un esquema orquestado llamado **Agent Teams Lite**. Dicho directorio expone los *skills* en los que la IA analizó y verificó coberturas (TDD).

Para preservar además el **proceso de pensamiento arquitectónico**, extrajimos resoluciones heurísticas hacia la carpeta `Obsidian/`. Ese folder está preparado y formateado como **Vault técnico (Second Brain)**. Puedes abrir directamente dicha carpeta nativamente con Obsidian para navegar las decisiones de infraestructura, ejemplos de fallas y blindajes mediante visualización interna con *backlinks*.

### 🚀 Integración en APIs HTTP (Ejemplo Real)
Al estar diseñado como una arquitectura de *Dominio Puro*, este módulo es agnóstico del Framework HTTP, lo que lo hace fácilmente conectable. 
Acá tenés un ejemplo de cómo se integraría en un controlador de **Express.js**:

```javascript
import express from 'express';
// Importando la lógica transpilada
import { analyzeStructure, moveCategory } from './dist/operations';

const app = express();
app.use(express.json());

// Endpoint que recibe el JSON asqueroso de Base de Datos y lo pasa por el analizador
app.post('/api/categories/analyze', (req, res) => {
    // Si viene roto, el analizador lo absorbe y devuelve las Anomalías elegantemente
    const report = analyzeStructure(req.body);
    res.status(200).json(report); 
});

// Endpoint inmutable para movimiento topológico
app.patch('/api/categories/move/:id', (req, res) => {
    try {
        const result = moveCategory(req.body.tree, Number(req.params.id), req.body.newParentId);
        res.status(200).json(result);
    } catch (error) {
        // Acá atrapa y devuelve limpiamente si intentan mover a un padre nulo o cíclico.
        res.status(400).json({ error: error.message });
    }
});
```

## 📊 Análisis Técnico

### Complejidad Temporal y Espacial

| Operación | Complejidad Temporal | Complejidad Espacial | Razón |
| :--- | :--- | :--- | :--- |
| `getActiveLeafPaths` | $O(n \log n)$ | $O(d)$ | Recorrido $O(n)$ + Ordenamiento $O(k \log k)$. |
| `findCategoryById` | $O(n)$ | $O(d)$ | Caso peor: recorrer todo el árbol. |
| `analyzeStructure` | $O(n)$ | $O(n)$ | Recorrido + Set de IDs para detectar duplicados. |
| `moveCategory` | $O(n)$ | $O(n)$ | Validación $O(n)$ + Clonado profundo del árbol. |

*Donde $n$ es el número total de nodos, $d$ es la profundidad máxima y $k$ es el número de hojas.*

### Mitigación de Árboles Profundos

En entornos de backend reales, las estructuras jerárquicas pueden crecer significativamente. Para asegurar la robustez del sistema, se aplicaron las siguientes estrategias:

1.  **DFS Iterativo:** En lugar de usar recursión, que consume memoria en el stack de llamadas del sistema (limitado), todas las funciones de búsqueda y recorrido utilizan un **stack explícito en el heap**. Esto evita errores de `Maximum call stack size exceeded`.
2.  **Cycle Detection Preventivo:** El uso de un `ancestors Set` durante el recorrido garantiza que, incluso si llega una estructura malformada con referencias circulares, el sistema detecte la anomalía y corte el procesamiento de esa rama, evitando bucles infinitos y agotamiento de recursos.
3.  **Lazy Cloning:** El clonado del árbol en `moveCategory` solo ocurre si todas las validaciones de negocio previas (source, target, cycles) pasan, ahorrando memoria en operaciones inválidas.

## 🛠️ TypeScript y Estándares de Configuración

Detrás del tooling de bajo nivel, no dejamos librerías al azar:

*   **TypeScript (~5.5.4):** Se ancló (“pin”) la versión explícita en `package.json` para garantizar 100% compatibilidad con el engine AST parser visual de `@typescript-eslint/eslint-plugin`. Si utilizáramos las betas emergentes (ej. 5.9.3) el ecosistema del Linter nos presentaría falsos warnings al momento del CI/CD.
*   **tsconfig.json vs tsconfig.build.json:** 
    *   `tsconfig.json` levanta toda la fuente `src/` sirviendo la IDE y tests sin restricciones emitiendo un control de tipo total en la máquina (`noEmit: true`, `sourceMap: true`).
    *   `tsconfig.build.json` extiende (inheritance) al primero pero ignora drásticamente la compilación de `src/__tests__` en la carpeta `dist`. Así, reducimos peso y tamaño del artefacto publicable final para el microservicio de producción.
*   **Nomenclatura:** Se sigue **CamelCase** para variables/funciones y **PascalCase** para tipos/interfaces, manteniendo consistencia con el ecosistema moderno de TS.
*   **Single Responsibility Principle (SRP):** Cada función hace una sola cosa. `analyzeStructure` delega la validación de nodos a `validateNode`, el recorrido al motor de DFS, y el cálculo de rutas a otra operación.

## 🧪 Estrategia de Testing (TDD)

Se utilizó **Strict TDD (Red-Green-Refactor)** para toda la implementación.
*   **Jest + ts-jest:** El estándar de la industria para tests rápidos y tipados.
*   **Fixtures Reutilizables:** Centralizamos los árboles de prueba (casos felices, ciclos, nulos) para asegurar que todos los componentes se prueben contra los mismos escenarios de borde.
*   **Coverage:** El objetivo es mantener >80% de cobertura en todas las líneas de negocio.

## 🚀 Cómo Ejecutar el Proyecto

### Requisitos
*   Node.js >= 18.x
*   npm

### Instalación
```bash
npm install
```

### 🧪 Ejecutar Tests
Para correr la suite completa de 45 tests (Fases 1 a 4):
```bash
npm test
```

Para correr un test de forma **individual** y aislada (muy útil para debuggear):
```bash
npm test -- src/__tests__/phase1.test.ts
```

### 📈 Cobertura de Código
Para generar el reporte de cobertura y asegurar el 100% de eficacia:
```bash
npm run test:coverage

# Salida esperada (Resumen):
# All files       | 99.34% Stmts | 98.5% Branch | 100% Funcs | 100% Lines
# Test Suites: 4 passed, 4 total
# Tests:       45 passed, 45 total
```

### 🧹 Linter
Para asegurarte de que el estilo de código es prolijo, estandarizado (estilo API) y sin variables huérfanas:
```bash
npm run lint

# Salida esperada:
# > gaspre-tech@1.0.0 lint
# > eslint . --ext .ts
# (Retorna silenciosamente si todo está correcto)
```

### 🏗️ Verificación de Tipos y Construcción (Build)
El proyecto está pensado con un estilo de código modular y robusto, preparado para integrarse instantáneamente a un caso de uso de una **API HTTP** (Express, Nest, etc). Todas las funciones son atómicas y sin estado guardado transversal.

Para asegurar que todo el TypeScript compila bajo estrictas validaciones:
```bash
npm run typecheck
```

Para generar la versión de producción emitiendo archivos transpialados, excluyendo tests directamente:
```bash
npm run build

# Salida esperada:
# Manda todo `src/` (excepto tests) -> `dist/` indexado como commonjs.
```

## ⚙️ CI/CD y Automatización

Para evitar fricción manual e incentivar una mentalidad ágil corporativa, incluimos un workflow de **GitHub Actions** (`.github/workflows/ci.yml`). 
*   **Trigger:** Cada vez que hagas un `push` a la rama `main` (o un PR).
*   **Matrix:** Corre el set entero en `Node 18.x` y `Node 20.x`.
*   **Flow Incorruptible:** Ejecuta recursivamente y secuencial: `npm ci` > `typecheck` > `lint` > `test:coverage` > `build`. Si uno falla, frena el pull request.

---
*Diseñado con pasión por el detalle, el performance en la línea y una arquitectura sólida.*
