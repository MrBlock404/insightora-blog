---
title: "Cómo usar propiedades YAML y Bases en Obsidian"
description: "Aprende a escribir propiedades YAML en Obsidian, dominar la sintaxis de archivos .base y bloques base, y crear vistas en tabla, tarjetas o lista."
category: "Herramientas"
publishedAt: "2026-12-04"
readingTime: "5 min"
image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/2023_Obsidian_logo.svg/1280px-2023_Obsidian_logo.svg.png"
---

Acumular cientos de notas en Markdown pierde utilidad cuando no puedes filtrar proyectos vencidos ni ordenar entregas por fecha o prioridad. Aprender **cómo usar propiedades YAML y Bases en Obsidian** te permite convertir cualquier carpeta en vistas de tabla, tarjetas o tablero de forma nativa, sin instalar plugins de terceros ni escribir consultas complejas.

Si te interesa organizar tu trabajo diario con otras apps, revisa [Herramientas](/categoria/herramientas/) o nuestra guía sobre [cómo usar fórmulas 2.0 en Notion con ejemplos](/articulos/como-usar-formulas-2-notion/).

## Obsidian Bases frente a Dataview: qué cambia

| Aspecto | Obsidian Bases (Nativo) | Dataview (Plugin comunidad) |
| :--- | :--- | :--- |
| **Instalación** | Integrado en Obsidian | Requiere plugin externo |
| **Edición directa** | Permite editar celdas YAML desde la tabla | Solo lectura en tablas estándar |
| **Configuración** | Interfaz visual + YAML en `.base` | Consultas en DQL o JavaScript |
| **Vistas nativas** | Tabla, tarjetas, lista, kanban y mapa | Tablas y listas en texto |

## Paso 1: Tipos de propiedades YAML y bloque real

Las **Propiedades** (*Properties*) se colocan en la parte superior de cada nota entre dos líneas de tres guiones (`---`). Puedes insertarlas con `Ctrl + ;` (`Cmd + ;` en Mac) o editarlas en modo fuente. Obsidian admite seis tipos nativos además de campos especiales como `tags` y `aliases`:

| Tipo | Ejemplo YAML | Uso en Bases |
| :--- | :--- | :--- |
| **Texto (`Text`)** | `estado: en-curso` | Categorías, estados o enlaces `"[[Nota]]"` |
| **Lista (`List`)** | `tags: [proyecto, web]` | Múltiples etiquetas o responsables |
| **Número (`Number`)** | `presupuesto: 1850` | Montos, puntuaciones y fórmulas |
| **Casilla (`Checkbox`)** | `aprobado: true` | Filtros binarios (`true` / `false`) |
| **Fecha (`Date`)** | `entrega: 2026-12-22` | Orden cronológico `AAAA-MM-DD` |
| **Fecha y hora (`Date & time`)** | `revision: 2026-12-04T09:30:00` | Marca temporal ISO completa |

Copia este bloque YAML real al inicio de una nota de proyecto:

```yaml
---
titulo: "Rediseño web Q4"
estado: en-curso
prioridad: 1
presupuesto: 1850
aprobado: true
entrega: 2026-12-22
revision: 2026-12-04T09:30:00
responsables:
  - "[[Ana López]]"
  - "[[Carlos Ruiz]]"
tags:
  - proyecto
  - web
---
```

Usa siempre nombres exactos en minúsculas y sin tildes (`estado`, `entrega`). Si mezclas `Estado` y `status`, Bases creará dos columnas separadas.

## Paso 2: Activa Bases y usa archivo `.base` o bloque `base`

1. Entra a **Ajustes > Plugins principales** y activa **Bases**.
2. Crea la vista mediante cualquiera de estos dos métodos nativos:
   - **Archivo `.base`:** ejecuta **Bases: Create new base** desde la paleta de comandos para guardar un archivo independiente (por ejemplo, `Proyectos.base`), reutilizable en cualquier nota con `![[Proyectos.base]]`.
   - **Bloque `base`:** inserta un bloque cercado etiquetado como `base` directo dentro de una nota Markdown para mostrar la vista ahí mismo sin crear otro archivo.

## Paso 3: Sintaxis completa de `.base` y tipos de vistas

Tanto los archivos `.base` como los bloques `base` usan la misma estructura YAML con cinco claves posibles: `filters`, `formulas`, `properties`, `summaries` y `views`.

````markdown
```base
filters:
  and:
    - file.hasTag("proyecto")
    - aprobado == true
    - not:
        - file.inFolder("Archivo")

formulas:
  costo_prioridad: "(presupuesto / prioridad).toFixed(0)"

properties:
  file.name:
    displayName: "Nota"
  estado:
    displayName: "Estado"
  presupuesto:
    displayName: "Presupuesto"
  formula.costo_prioridad:
    displayName: "Índice"

summaries:
  presupuesto: Sum

views:
  - type: table
    name: "Activos"
    filters:
      and:
        - 'estado != "completado"'
    groupBy:
      property: estado
      direction: ASC
    order:
      - file.name
      - estado
      - entrega
      - presupuesto
      - formula.costo_prioridad
    summaries:
      presupuesto: Sum
  - type: cards
    name: "Tarjetas"
    order:
      - file.name
      - estado
      - entrega
```
````

Dentro de `views` puedes alternar entre cinco diseños cambiando el campo `type`:

- **`table`:** muestra notas como filas y propiedades, atributos (`file.name`, `file.folder`, `file.mtime`) o fórmulas (`formula.*`) como columnas editables.
- **`cards`:** presenta las notas en cuadrícula visual, ideal para catálogos o libros con imagen de portada.
- **`list`:** genera listas con viñetas o numeración junto a propiedades clave.
- **`kanban`:** organiza notas en columnas agrupadas por estado o prioridad.
- **`map`:** ubica notas como pines geográficos usando coordenadas (requiere instalar el plugin oficial Maps).

## Errores comunes y casos límite

### Errores comunes al trabajar con YAML y Bases
- **Escribir texto antes del primer `---`:** el bloque YAML debe iniciar en la línea 1 del archivo. Si dejas un título o salto arriba, Obsidian no detectará propiedades.
- **Poner símbolos o comas en números:** escribe `1850` o `1850.50`, nunca `"$1,850"`, o Bases lo tratará como texto y fallarán las sumas en `summaries`.
- **Confundir filtros globales con filtros de vista:** la clave `filters` en la raíz aplica a todas las pestañas; para filtrar solo una pestaña, coloca `filters` dentro del bloque de esa vista bajo `views`.

### Casos límite a considerar
- **Enlaces internos dentro del YAML:** los wikilinks como `"[[Ana López]]"` requieren comillas dobles porque los corchetes sin comillas definen listas en YAML.
- **Bóvedas con miles de archivos:** como Bases evalúa toda la bóveda por defecto, empieza siempre `filters` con `file.inFolder("Carpeta")` o `file.hasTag("etiqueta")` para mantener la carga rápida.
- **Convivencia con Dataview:** ambos leen el mismo YAML estándar de tus notas, así que puedes migrar de forma gradual sin tocar tus archivos existentes.

## Preguntas frecuentes (FAQ)

### ¿Las propiedades YAML rompen mis notas si cambio de aplicación?
No. El encabezado YAML entre guiones (`---`) es un estándar de texto plano compatible con la mayoría de editores Markdown y generadores de sitios estáticos.

### ¿Qué diferencia hay entre un archivo `.base` y un bloque `base`?
El archivo `.base` se guarda aparte y puedes incrustarlo en múltiples notas con `![[nombre.base]]`, mientras que el bloque cercado `base` vive dentro de una sola nota. Ambos comparten exactamente la misma sintaxis YAML.

### ¿Puedo editar propiedades directamente desde una tabla de Bases?
Sí. En la vista `table` puedes hacer clic en celdas de texto, listas, casillas, números o fechas para modificarlos sin abrir la nota, y Obsidian guarda el cambio en el YAML original.

### ¿Qué tipos de vistas admite Obsidian Bases?
Admite vistas de tabla (`table`), tarjetas (`cards`), lista (`list`), columnas (`kanban`) y mapa (`map` mediante el plugin oficial Maps).

### ¿Se pueden hacer cálculos matemáticos en Bases sin usar Dataview?
Sí. La sección `formulas` permite calcular diferencias entre fechas o divisiones con `.toFixed(2)` y mostrarlas como columna usando `formula.nombre`.

## Fuentes e Imágenes

### Fuentes de información
- Documentación oficial de Propiedades en Obsidian: [help.obsidian.md/properties](https://help.obsidian.md/properties)
- Documentación oficial de Obsidian Bases: [help.obsidian.md/bases](https://help.obsidian.md/bases)
- Sintaxis oficial de Bases: [help.obsidian.md/bases/syntax](https://help.obsidian.md/bases/syntax)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`2023 Obsidian logo`):** Autor: Obsidian · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2023_Obsidian_logo.svg) · Licencia: **CC BY 4.0**.
