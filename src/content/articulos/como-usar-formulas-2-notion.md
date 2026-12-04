---
title: "Cómo usar fórmulas 2.0 en Notion con ejemplos prácticos"
description: "Aprende la sintaxis de fórmulas 2.0 en Notion con map(), filter() y acceso directo a relaciones sin crear rollups innecesarios."
category: "Herramientas"
publishedAt: "2026-12-04"
readingTime: "6 min"
image: "https://upload.wikimedia.org/wikipedia/commons/2/27/Excel_chart.PNG"
---

Si alguna vez intentaste calcular el avance de un proyecto en Notion usando la sintaxis antigua, seguramente te encontraste con fórmulas llenas de paréntesis difíciles de leer y rollups intermedios obligatorios. Saber **cómo usar fórmulas 2.0 en Notion con ejemplos** simplifica todo ese trabajo gracias a una escritura encadenada mucho más limpia.

Con Notion Formulas 2.0 puedes acceder directamente a propiedades de bases de datos relacionadas, filtrar listas y aplicar colores al texto sin columnas auxiliares. Encuentra más guías en [Herramientas](/categoria/herramientas/).

## Qué cambió entre Fórmulas 1.0 y Fórmulas 2.0

| Aspecto | Fórmulas 1.0 (Antigua) | Fórmulas 2.0 (Actual) |
| :--- | :--- | :--- |
| **Referencia a propiedades** | `prop("Estado")` | Directo como chip: `Estado` |
| **Encadenamiento** | Funciones anidadas `round(divide(...))` | Con punto: `valor.divide(total).round()` |
| **Relaciones** | Obligaba a crear un *Rollup* primero | Acceso directo: `Tareas.map(current.Estado)` |
| **Formato visual** | Texto plano únicamente | `.style("green", "b")` para color y negrita |

## Ejemplo 1: Calcular el porcentaje de tareas completadas sin Rollup

1. Crea una propiedad **Relación** llamada `Tareas` vinculada a tu base de datos de tareas.
2. Agrega una propiedad **Fórmula** llamada `Progreso`.
3. Escribe la expresión encadenada usando `filter()` y `length()`:
   ```text
   (Tareas.filter(current.Estado == "Hecho").length() / Tareas.length() * 100).round() + "%"
   ```

## Ejemplo 2: Resaltar fechas vencidas con color automático

1. Usa `if()` junto con `.style()` para mostrar un aviso visual cuando una entrega ya pasó:
   ```text
   if(Fecha < now() and Estado != "Hecho", "Atrasada".style("red", "b"), "En tiempo".style("green"))
   ```

## Preguntas frecuentes (FAQ)

### ¿Mis fórmulas antiguas de Notion dejan de funcionar?
No. Notion migró automáticamente las fórmulas anteriores a la sintaxis 2.0 manteniendo su funcionamiento.

### ¿Puedo usar `map()` para sumar precios o horas desde otra tabla?
Sí. Basta con escribir `Tareas.map(current.Horas).sum()` para obtener el total sin crear un rollup adicional.

## Fuentes e Imágenes

### Fuentes de información
- Actualización oficial de Fórmulas 2.0 en Notion: [notion.so/help/formulas-2-update](https://www.notion.so/help/formulas-2-update)
- Sintaxis oficial de fórmulas en Notion: [notion.so/help/formula-syntax](https://www.notion.so/help/formula-syntax)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`Excel chart`):** Autor: Brews ohare · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Excel_chart.PNG) · Licencia: **Dominio Público**.
