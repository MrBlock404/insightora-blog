---
title: "Cómo usar fórmulas 2.0 en Notion con ejemplos prácticos"
description: "Aprende la sintaxis de fórmulas 2.0 en Notion con map(), filter(), let(), ifs() y acceso directo a relaciones sin crear rollups innecesarios."
category: "Herramientas"
publishedAt: "2026-12-04"
readingTime: "5 min"
image: "https://upload.wikimedia.org/wikipedia/commons/2/27/Excel_chart.PNG"
---

Si intentaste calcular el avance de un proyecto en Notion con la sintaxis clásica, seguramente lidiaste con paréntesis anidados y propiedades *Rollup* auxiliares solo para contar tareas cerradas. Aprender **cómo usar fórmulas 2.0 en Notion con ejemplos** simplifica ese trabajo: lees bases relacionadas directamente, encadenas métodos con punto y aplicas color al resultado.

Con Notion Formulas 2.0 el editor admite saltos de línea (`Shift + Enter`), comentarios (`/* nota */`), variables locales y salidas enriquecidas como fechas, páginas o listas. Encuentra más flujos en [Herramientas](/categoria/herramientas/) o revisa [propiedades YAML y Bases en Obsidian](/articulos/propiedades-yaml-bases-obsidian/).

## Qué cambió entre Fórmulas 1.0 y Fórmulas 2.0

| Aspecto | Fórmulas 1.0 (Clásica) | Fórmulas 2.0 (Actual) |
| :--- | :--- | :--- |
| **Propiedades** | Texto fijo `prop("Estado")` | Tokens o chips interactivos (`Estado`) |
| **Encadenamiento** | Funciones anidadas `round(divide(...))` | Con punto: `valor.divide(total).round()` |
| **Relaciones** | Exigía crear un *Rollup* previo | Acceso directo: `Tareas.map(current.Estado)` |
| **Variables** | No existían; tocaba repetir código | `let()` y `lets()` para reutilizar valores |
| **Formato visual** | Texto plano sin estilos | `.style("green", "b")` para color y negrita |

## Cómo funcionan los tokens (chips) y `current`

En el editor moderno, las propiedades de tu tabla aparecen como **tokens** o **chips** grises con el nombre exacto de la columna. Si pegas texto plano desde otra guía y tu columna tiene otro nombre o tilde, la expresión fallará hasta que borres ese texto y selecciones el chip desde el autocompletado (o escribas `prop("Nombre exacto")`, que Notion convierte en chip).

Por su parte, `current` representa cada elemento individual al recorrer una relación o selección múltiple con `map()` o `filter()`. Así puedes leer propiedades de la tabla vinculada usando `current.Estado`, `current.Horas` o `current.Fecha`.

## Ejemplo 1: Porcentaje de avance sin Rollup y sin división por cero

Este es uno de los casos más útiles en gestores de proyectos. Supón una base de datos de **Proyectos** con una relación llamada `Tareas`, vinculada a otra base de tareas que tiene una propiedad `Estado`.

1. Crea una propiedad **Fórmula** llamada `Progreso`.
2. Evita el fallo clásico de dividir entre cero cuando un proyecto todavía no tiene tareas vinculadas usando `if()` y `Tareas.length() == 0`:

```text
if(Tareas.length() == 0, "0%", (Tareas.filter(current.Estado == "Hecho").length() / Tareas.length() * 100).round() + "%")
```

Si en lugar de mostrar texto con el signo `%` quieres usar la barra de progreso nativa de Notion, cambia `"0%"` por `0` y devuelve un número entre `0` y `1` para que Notion reconozca el formato numérico porcentual:

```text
if(Tareas.length() == 0, 0, (Tareas.filter(current.Estado == "Hecho").length() / Tareas.length()).round(2))
```

## Ejemplo 2: Limpiar fórmulas repetitivas con `let()` y `lets()`

En el ejemplo anterior, `Tareas.length()` aparece dos veces. En expresiones largas repetir búsquedas vuelve la fórmula difícil de leer. Para guardar un valor en memoria dentro de la misma fórmula usa `let(nombre, valor, expresion)` cuando necesites una sola variable, o `lets(var1, val1, var2, val2, resultado)` cuando necesites varias en cadena:

```text
lets(
  total, Tareas.length(),
  hechas, Tareas.filter(current.Estado == "Hecho").length(),
  if(total == 0, "Sin tareas", (hechas / total * 100).round() + "% completado")
)
```

Usar `lets()` permite escribir fórmulas de diez o quince líneas tan claras como un pequeño bloque de código, y puedes añadir explicaciones entre `/*` y `*/` sin afectar el cálculo.

## Ejemplo 3: Múltiples estados con `ifs()` y `.style()`

Cuando necesitas clasificar un proyecto en más de dos categorías (por ejemplo: sin iniciar, atrasado, en riesgo o terminado), anidar varios `if()` vuelve confuso el cierre de paréntesis. La función `ifs()` evalúa pares de condición y resultado en orden, terminando con un valor por defecto al final:

```text
ifs(
  Estado == "Hecho", "Completado".style("green", "b"),
  Fecha.empty(), "Sin fecha asignada".style("gray"),
  Fecha < today(), "Vencida".style("red", "b"),
  Fecha == today(), "Vence hoy".style("orange", "b"),
  "En tiempo".style("blue")
)
```

En este ejemplo, la primera condición que se cumpla detiene la evaluación y devuelve el texto con color y negrita (`"b"`).

## Casos límite que conviene contemplar

- **Relaciones vacías o tareas borradas:** dividir entre `.length()` da error matemático si la relación no tiene páginas; protege siempre con `if(lista.length() == 0, ...)` o `empty()`.
- **Tipos mezclados en `if()` o `ifs()`:** todas las ramas deben devolver el mismo tipo (texto, número o fecha). Si mezclas `0` y `"Completado"`, Notion marca error; convierte números con `.format()`.
- **Comparar `now()` frente a `today()`:** `now()` incluye hora exacta, así que una fecha sin hora (las `00:00` de hoy) siempre resulta menor que `now()`. Para días calendario usa `today()`.
- **Relaciones grandes:** encadenar varios `map()` y `filter()` sobre más de 300 tareas vinculadas puede volver lenta la vista de tabla.

## Errores comunes al escribir Fórmulas 2.0

- **Pegar texto plano esperando que sea chip:** si copias `Tareas.map(current.Estado)` y tu columna cambia una tilde o mayúscula, borra el texto y elige la propiedad real desde el menú del editor.
- **Confundir `==` con `=`:** Notion exige doble signo igual (`==`) para comparar valores.
- **Olvidar que `style()` devuelve texto:** al aplicar `.style("green")` a un número ya no puedes sumarlo en otra columna porque su salida pasa a ser texto enriquecido.

## Preguntas frecuentes (FAQ)

### ¿Mis fórmulas antiguas de Notion 1.0 dejan de funcionar?
No. Notion migró automáticamente las fórmulas creadas con la sintaxis anterior al nuevo motor manteniendo sus resultados actuales, aunque al editarlas verás propiedades convertidas en tokens y acceso a las nuevas funciones.

### ¿Qué diferencia hay entre `let()` y `lets()` en Notion?
`let()` acepta exactamente tres argumentos para definir una sola variable (`let(nombre, valor, resultado)`). `lets()` permite declarar múltiples pares de variable y valor en secuencia antes de devolver el resultado final, y cada variable puede usar las anteriores.

### ¿Puedo sumar montos o horas de otra base de datos sin usar Rollup?
Sí. Con una propiedad relación llamada `Tareas`, la expresión `Tareas.map(current.Horas).sum()` extrae el campo numérico de cada tarea relacionada y lo suma directamente en la tabla principal.

### ¿Cómo evito el error de división por cero en barras de progreso?
Comprueba primero si la lista relacionada está vacía con `if(Tareas.length() == 0, 0, ...)` o `if(Tareas.empty(), "0%", ...)` antes de dividir entre el total de elementos.

### ¿Por qué mi fórmula dice que un proyecto de hoy ya está vencido?
Porque `now()` evalúa la hora actual exacta y una fecha sin hora en Notion se interpreta como las `00:00`. Cambia `now()` por `today()` si solo necesitas comparar días completos.

## Fuentes e Imágenes

### Fuentes de información
- Guía oficial de Notion sobre Fórmulas 2.0 y novedades del editor: [notion.so/help/guides/new-formulas-whats-changed](https://www.notion.so/help/guides/new-formulas-whats-changed)
- Referencia oficial de sintaxis y funciones de fórmulas en Notion: [notion.so/help/formula-syntax](https://www.notion.so/help/formula-syntax)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`Excel chart`):** Autor: Brews ohare · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Excel_chart.PNG) · Licencia: **Dominio Público**.
