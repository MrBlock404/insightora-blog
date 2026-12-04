---
title: "Cómo crear una base de conocimiento en Claude Projects"
description: "Aprende a configurar Claude Projects en planes de pago, aprovechar los 200K tokens y el modo RAG, y copiar plantillas de instrucciones listas."
category: "IA y Productividad"
publishedAt: "2026-12-04"
readingTime: "5 min"
image: "https://upload.wikimedia.org/wikipedia/commons/2/27/Artificial_Neural_Network_with_Chip.png"
---

Copiar el mismo manual de estilo, las reglas de formato y tres documentos de contexto cada vez que abres un chat nuevo desperdicia tiempo y consume mensajes. Aprender **cómo crear una base de conocimiento en Claude Projects** te permite reunir archivos e instrucciones fijas en un espacio de trabajo para que cada chat nuevo arranque con las mismas reglas desde el primer mensaje.

Para trabajar con bases de conocimiento completas y modo RAG necesitas un **plan de pago** (Claude Pro, Max, Team o Enterprise). Si quieres comparar flujos de organización documental, visita [IA y Productividad](/categoria/ia-y-productividad/) o consulta [cómo generar resumen de audio en español en NotebookLM](/articulos/resumen-audio-espanol-notebooklm/).

## Cómo funcionan los ~200K tokens y el modo RAG en Projects

Cada proyecto combina instrucciones permanentes, archivos de referencia (*Project knowledge*) e hilos de chat independientes que consultan esa base.

| Característica | Chat normal | Project en contexto directo | Project con modo RAG activo |
| :--- | :--- | :--- | :--- |
| **Disponibilidad** | Plan gratis y de pago | Planes de pago (Pro, Max, Team, Enterprise) | Planes de pago (activación automática) |
| **Capacidad de lectura** | Archivos por turno | Ventana estándar (~200K tokens) | Hasta 10x más capacidad mediante búsqueda |
| **Cómo procesa archivos** | Solo dentro del hilo | Carga el material completo en memoria | Recupera fragmentos relevantes por pregunta |
| **Reglas compartidas** | Debes repetirlas | Se aplican en todos los chats del proyecto | Se aplican junto con búsqueda semántica |

Mientras tus documentos caben en la ventana estándar de **~200K tokens** (alrededor de 150,000 palabras o unas 400 a 500 páginas limpias), Claude lee casi todo el contenido en cada turno. Cuando el volumen se acerca o supera ese tope, activa de forma automática el **modo RAG** (*Retrieval-Augmented Generation*). En ese modo usa una herramienta interna de búsqueda para extraer únicamente los fragmentos relevantes para tu consulta actual, multiplicando hasta por diez la capacidad del proyecto sin bloquear el chat.

## Paso 1: Crea el proyecto y ordena los nombres de archivo

1. Inicia sesión en [claude.ai](https://claude.ai/) con tu plan de pago, abre el menú izquierdo y entra a **Projects**.
2. Pulsa **+ New Project**, asigna un nombre claro (por ejemplo, `Editorial Blog Tecnología`) y una descripción breve. Claude no lee el título ni la descripción como parte del prompt, así que coloca todas las reglas operativas en las instrucciones.
3. Nombra tus documentos de forma descriptiva (`guia-estilo-2026.md` o `tarifas-q4.csv`) en lugar de `final_v2.pdf`. Cuando se activa el modo RAG, los nombres claros ayudan al buscador interno a localizar el archivo correcto.

## Paso 2: Configura instrucciones copiables en Set project instructions

Haz clic en **Set project instructions** y mantén el texto enfocado en rol, reglas y formato; los datos extensos van mejor en archivos adjuntos. Puedes copiar y adaptar cualquiera de estas plantillas:

### Plantilla 1: Redacción editorial y guías paso a paso

```text
Rol: Actúas como editor técnico senior para nuestro blog en español neutro.

Reglas de estilo:
- Responde directo desde el primer párrafo, sin saludos ni cierres motivacionales.
- Usa tablas comparativas cuando expliques más de tres opciones o límites técnicos.
- Verifica cifras, rutas de menú y límites en los archivos de Project knowledge antes de escribir.
- Si un dato no figura en los documentos adjuntos ni estás seguro, indícalo de forma explícita.

Formato:
- Encabezados H2 y H3 claros, párrafos breves y pasos numerados reproducibles.
```

### Plantilla 2: Soporte técnico basado en manuales

```text
Rol: Especialista de soporte técnico nivel 2. Respondes solo con base en Project knowledge.

Instrucciones:
1. Consulta primero los archivos de arquitectura y errores frecuentes del proyecto.
2. Cita el nombre exacto del archivo fuente al final de cada procedimiento.
3. Si el error no aparece en los manuales, entrega tres comprobaciones diagnósticas y aclara que falta documentación oficial.
4. Conserva intactos los comandos de terminal y bloques YAML.
```

## Paso 3: Sube tus documentos y revisa el porcentaje de contexto

1. En el panel derecho bajo **Project knowledge**, pulsa **+** para subir PDF, Markdown (`.md`), CSV, código fuente o texto plano (hasta 30 MB por archivo).
2. Revisa la barra de capacidad del contexto. Al acercarse al límite de ~200K tokens verás el indicador de que el proyecto pasa al modo de recuperación extendida (RAG).
3. Abre un chat nuevo dentro del proyecto y pídele que confirme las reglas activas o resuma una sección concreta de alguno de tus archivos.

## Errores comunes y casos límite

### Errores comunes al configurar Claude Projects
- **Subir tablas capturadas como imagen en PDF:** si el PDF no tiene texto seleccionable, las columnas se mezclan. Convierte las tablas a CSV o Markdown antes de subirlas.
- **Mantener versiones duplicadas:** subir `politicas-2025.pdf` y `politicas-2026.pdf` a la vez provoca respuestas mezcladas; borra los archivos obsoletos.
- **Pegar manuales enteros en Project instructions:** unas instrucciones gigantes gastan contexto en cada mensaje; guarda la documentación extensa como archivo `.md` en *Project knowledge*.

### Casos límite a considerar
- **Comparaciones globales bajo modo RAG:** en modo directo (~200K tokens) Claude ve todo el texto junto; en modo RAG lee fragmentos recuperados por búsqueda. Para auditar dos documentos completos línea por línea, mantén el proyecto debajo del umbral RAG o nombra ambos archivos explícitamente en tu prompt.
- **Chats abiertos tras actualizar archivos:** los chats nuevos leen la versión recién subida al instante, mientras que los hilos antiguos conservan su historial previo. Abre un chat nuevo después de reemplazar documentos importantes.
- **Proyectos compartidos en Team y Enterprise:** los miembros comparten los archivos e instrucciones del espacio, pero cada usuario gasta su propia cuota de mensajes.

## Preguntas frecuentes (FAQ)

### ¿Claude Projects requiere plan de pago?
Sí. Para utilizar Claude Projects con bases de conocimiento completas, almacenamiento ampliado y modo RAG automático necesitas un plan de pago como Claude Pro, Max, Team o Enterprise.

### ¿Qué diferencia hay entre ~200K tokens y el modo RAG en Projects?
La ventana estándar de ~200K tokens carga todos tus archivos directamente en memoria activa. Cuando superas ese umbral en un plan de pago, el modo RAG activa una búsqueda semántica que amplía hasta diez veces la capacidad total consultando solo los fragmentos pertinentes.

### ¿Los chats dentro de un Proyecto se mezclan entre sí?
No. Todos los hilos comparten las mismas instrucciones y archivos de *Project knowledge*, pero cada conversación mantiene su historial aislado.

### ¿Qué formato de archivo conviene subir a Project knowledge?
Texto plano, Markdown (`.md`), CSV y archivos de código ofrecen la extracción más limpia. Los PDF funcionan bien siempre que contengan texto seleccionable en lugar de páginas escaneadas sin OCR.

### ¿Cómo mejoro la precisión cuando tengo muchos archivos subidos?
Usa nombres descriptivos en los archivos y menciona el nombre exacto del documento dentro de tu pregunta (por ejemplo: *"Según `guia-estilo-2026.md`, ¿cómo formateo las tablas?"*).

## Fuentes e Imágenes

### Fuentes de información
- Guía oficial de Anthropic para crear y gestionar proyectos: [support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects)
- Sitio oficial de Claude: [claude.ai](https://claude.ai)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`Artificial Neural Network with Chip`):** Autor: mikemacmarketing / Liam Huang · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Artificial_Neural_Network_with_Chip.png) · Licencia: **CC BY 2.0**.
