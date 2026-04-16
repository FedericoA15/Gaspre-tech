# 🌿 Casos de Uso y Anatomía Estructural

Para ilustrar de manera visual cómo trabaja internamente el conjunto de herramientas del Dominio, documentamos aquí las operaciones más representativas:

### Caso 1: Búsqueda y Ruteo (Phase 1 & 2)
La extracción de elementos _Leaf_ (Hojas) depende de una propiedad condicional en cadena: **Si un ancestro está apagado, la rama entera se pudre y se omite**.

```text
🌲 Árbol Original:
Raíz (Active)
 ├── Autos (Active)
 │    └── Sedanes (Active) -> 🍃 HOJA VALIDA
 └── Motos (Inactive)
      └── Deportivas (Active) -> ❌ DESCARTADA POR PADRE
```
* **Resolución técnica:** Al ir apilando datos en el motor DFS, acoplamos y extendemos el metadato del ancestro hacia abajo. Si procesamos un nodo inactivo, sencillamente no transpolamos sus descendientes a futuras iteraciones del stack.

### Caso 2: Mutación Topológica Inmutable (Phase 4)
Mover nodos no es simplemente empujar punteros, implica prevención de quiebres conceptuales.

**Intentando Mover `A` dentro de `C`:**
```text
Raíz
 ├── A (ID: 2) -> ⚠️ SOURCE
 │   └── B (ID: 3)
 │       └── C (ID: 4) -> 🎯 TARGET (Hijo del Source!)
```
* **Resolución técnica:**
Antes de comprometer memoria ram replicando todo el árbol, lanzamos la heurística ultraligera `isDescendant(SourceNode, TargetId)`. 
1. Escanea solo los dominios internos debajo de `A`.
2. Como encuentra a `C` en sus ramas internas, aborta automáticamente la mutación y dispara un `throw Error` previniendo la creación de un Ouroboros (nodo que se apunta a sí mismo/nietos).

### Conclusión Heurística
Todas estas interacciones no alteran las referencias físicas de la memoria global del servidor (`structuredClone()`). Las pre-validaciones son $O(n)$ en costo temporal y reducen masivamente la basura generada (Garbage Collection).
