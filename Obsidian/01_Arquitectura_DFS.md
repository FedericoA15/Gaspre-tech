# 🏛️ Arquitectura del Motor DFS (Depth-First Search) Iterativo

### ❌ El Problema de la Recursión Tradicional
En el manejo de estructuras jerárquicas como árboles, la solución estándar y académica es una función recursiva pura. Sin embargo, en un entorno corporativo Backend productivo que suele ingestar datos masivos (decenas de miles de objetos anidados):
1. La recursión nativa en V8 (motor de JavaScript/Node.js) tiene un techo restrictivo de call stack.
2. Si la estructura anidada supera esta profundidad, crashea el servidor emitiendo `RangeError: Maximum call stack size exceeded`.
3. Es opaco para hacer *Trace* eficiente.

### ✅ Nuestra Solución Definitiva: `traverse.ts`
Implementamos una refactorización de base hacia un **DFS Iterativo** puro. En lugar de dejar que el stack nativo crezca descontrolado, emulamos la pila de llamadas almacenando "Frames" en un `Array` localizado dinámicamente en el *Heap* de la memoria RAM del servidor.

```typescript
const stack: Frame[] = [{ node: root, ancestors: new Set() }];
while(stack.length > 0) {
  const { node } = stack.pop()!;
  // validaciones y pushing de objetos iterativo nativo en Heap...
}
```

### 🧠 Resultados y Justificación Técnica
*   Otorga inmunidad total contra quiebres de callstack provocados por cargas gigantes de metadatos.
*   Centraliza y unifica la lógica de negocio; `findCategoryById` o rutinas topológicas de hojas ya no reinventan la rueda, solo envían un callback `ctx => boolean` al motor base y consumen el resultado.
