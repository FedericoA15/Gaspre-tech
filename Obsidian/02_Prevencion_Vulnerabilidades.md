# 🛡️ Casos Estándar de Vulnera y Defensa

Dado que el reto implicaba que la inyección de datos podía venir de *sistemas externos inconsistentes*, documentamos aquí la defensa base en operaciones de parseo atómicas:

### Vector 1: El Peligro de los Ciclos en Memoria (Tree-cycles)
Cuando integramos información de bases de datos relacionales corruptas (o malas queries JSON en sistemas legacy) al Dominio, un recurso puede terminar empaquetado apuntando a sí mismo (`1` apunta a `2`, y `2` guarda a `1`).
Un algoritmo ingenuo entraría en un ciclo `while (true)` asintótico; tu servidor físico explotaría la CPU al 100% y deberías reiniciar la máquina.

*   **⚡ Defensa Adoptada:** Rastreamos temporalmente la ruta exacta ascendente inyectando un set de `ancestors` (identificadores) pasados mutacionalmente hacia los constructores de memoria hijos. Si `ancestors.has(node.id)` salta como verdadero en cualquier nivel inferior, el motor levanta la alerta. Neutralizamos y apartamos ese puntero sin colapsar el programa, reportando `CYCLE_DETECTED`.

### Vector 2: Payloads Envenenados (Silent Nulls)
Una API pública puede devolver vacíos o arrays corrompidos sin avisar por tipado a nivel transaccional.
```json
{
  "name": "Categoría Base",
  "subcategories": [ null, undefined, { "name": "Roto", "id": "notNum" } ]
}
```

*   **⚡ Defensa Adoptada:** Los motores traen escudos tipo *Type-Guards* incorporados pre-compilados (`if (child == null) continue`).
Nuestro algoritmo *sobrevive* absorbiendo el impacto. Descarta el `null` al instante, procesa todos los otros elementos vecinos que sí sirven como unidad de negocio, y en la capa de reporte te avisa (mediante `INVALID_NODE` o `NULL_CHILD`) con exactitud asombrosa dóne ocurrió el golpe fallido. Mantiene los SLAs del servidor del 100%.
