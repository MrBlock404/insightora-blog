---
title: "Cómo usar propiedades YAML y Bases en Obsidian"
description: "Aprende a añadir metadatos YAML a tus notas y crear vistas de tabla nativas con Obsidian Bases sin depender de plugins externos."
category: "Herramientas"
publishedAt: "2026-12-04"
readingTime: "6 min"
image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/2023_Obsidian_logo.svg/1280px-2023_Obsidian_logo.svg.png"
---

Tener cientos de notas en Markdown sirve de poco si luego no puedes filtrarlas por estado, fecha o prioridad. Aprender **cómo usar propiedades YAML y Bases en Obsidian** te permite convertir tus apuntes sueltos en tablas organizadas de forma nativa, sin instalar plugins complejos ni escribir consultas difíciles.

Si ya usas herramientas de productividad y seguridad, revisa también nuestra sección de [Herramientas](/categoria/herramientas/) o nuestra guía de [Bitwarden gratis](/articulos/como-usar-bitwarden-gratis-guardar-contrasenas-seguras/).

## Obsidian Bases vs. Dataview: cuál elegir

| Aspecto | Obsidian Bases (Nativo) | Dataview (Plugin comunidad) |
| :--- | :--- | :--- |
| **Instalación** | Integrado en Obsidian | Requiere plugin de terceros |
| **Curva de uso** | Visual (filtros y columnas con clics) | Requiere aprender sintaxis tipo SQL/JS |
| **Edición en tabla** | Puedes editar propiedades directo en la tabla | Solo lectura en la mayoría de vistas |
| **Ideal para** | Proyectos, CRM personal, tareas y catálogos | Consultas muy avanzadas y cálculos complejos |

## Paso 1: Añade propiedades YAML a tus notas

1. Abre una nota en Obsidian y pulsa `Ctrl + ;` (o `Cmd + ;` en Mac) para insertar una propiedad al inicio del archivo.
2. Agrega campos útiles y consistentes, por ejemplo: `estado` (`pendiente`, `en curso`, `hecho`), `prioridad` (`alta`, `media`, `baja`) y `fecha`.
3. Mantén siempre los mismos nombres de propiedad en todas tus notas para poder agruparlas después.

## Paso 2: Crea tu primera vista con Obsidian Bases

1. Activa el plugin interno **Bases** en **Ajustes > Plugins principales**.
2. Crea un archivo nuevo con extensión `.base` o inserta una vista desde el menú de comandos.
3. Configura un filtro sencillo (por ejemplo, `carpeta = Proyectos` y `estado != hecho`) y selecciona qué columnas YAML quieres ver.

## Preguntas frecuentes (FAQ)

### ¿Las propiedades YAML rompen mis archivos Markdown si cambio de app?
No. El bloque YAML (*frontmatter*) al principio del archivo es un estándar abierto compatible con casi cualquier editor Markdown o generador estático.

### ¿Puedo seguir usando Dataview junto con Bases?
Sí. Ambos leen exactamente las mismas propiedades YAML de tus notas, así que puedes migrar poco a poco sin perder nada.

## Fuentes e Imágenes

### Fuentes de información
- Documentación oficial de Propiedades en Obsidian: [help.obsidian.md/properties](https://help.obsidian.md/properties)
- Documentación oficial de Obsidian Bases: [help.obsidian.md/bases](https://help.obsidian.md/bases)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`2023 Obsidian logo`):** Autor: Obsidian · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2023_Obsidian_logo.svg) · Licencia: **CC BY 4.0**.
