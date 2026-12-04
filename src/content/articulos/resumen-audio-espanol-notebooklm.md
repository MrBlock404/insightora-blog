---
title: "Cómo generar resumen de audio en español en NotebookLM"
description: "Aprende a crear resúmenes de audio en español con NotebookLM, elegir variantes del idioma, trabajar con PDFs escaneados y evitar que salga en inglés."
category: "IA y Productividad"
publishedAt: "2026-12-04"
readingTime: "5 min"
image: "https://upload.wikimedia.org/wikipedia/commons/2/27/Artificial_Neural_Network_with_Chip.png"
---

Convertir un manual de cuarenta páginas o una carpeta de apuntes en una conversación de audio te permite repasar el material mientras caminas o viajas. Saber **cómo generar resumen de audio en español en NotebookLM** sirve para transformar tus documentos en un episodio hablado (*Audio Overview*) anclado directamente a tus fuentes, sin mezclar información externa.

A diferencia de un chat genérico, NotebookLM responde sobre el contenido del cuaderno que armas. Si buscas flujos similares, explora [IA y Productividad](/categoria/ia-y-productividad/) o revisa [cómo automatizar tareas en local con n8n](/articulos/como-instalar-usar-n8n-gratis-local-automatizar-tareas/).

## Capacidad, fuentes y variantes de idioma en NotebookLM

Antes de cargar documentos conviene conocer los límites del plan gratuito frente a las suscripciones de pago (NotebookLM Plus en Google One AI Premium o Workspace).

| Parámetro | Plan gratuito | Plan de pago (Plus / Workspace) | Detalle práctico |
| :--- | :--- | :--- | :--- |
| **Fuentes por cuaderno** | Hasta 50 fuentes | Hasta 300 o más | Incluye PDF, Docs, URLs, YouTube y texto |
| **Tamaño por fuente** | 500,000 palabras o 200 MB | 500,000 palabras o 200 MB | Aplica a cada archivo individual |
| **Idioma de salida** | Más de 50 idiomas | Más de 50 idiomas | Incluye variantes de español |
| **PDFs escaneados** | OCR automático integrado | OCR automático integrado | Conviene revisar la extracción si es viejo |

En el selector de idioma puedes escoger entre **Español (Latinoamérica)**, **Español (México)** y **Español (España)**. Elegir la variante correcta ajusta el acento, el vocabulario y las conjugaciones de las dos voces que narran el episodio.

## Paso 1: Sube tus fuentes sin pasar de 50 ni mezclar temas

1. Entra a [notebooklm.google.com](https://notebooklm.google.com/) con tu cuenta de Google y crea un **Nuevo cuaderno**.
2. Carga tus PDF, archivos de Google Docs, URLs o videos de YouTube sin superar **50 fuentes** si usas la versión gratuita.
3. Crea un cuaderno distinto por proyecto o materia; mezclar temas sin relación en un mismo espacio hace que el resumen intente conectar ideas inconexas.
4. Si tienes más de 50 apuntes cortos en texto, únelos primero en 4 o 5 documentos por bloque temático antes de subirlos.

## Paso 2: Configura el idioma de salida en español

1. En la esquina superior derecha del cuaderno, abre **Configuración** (ícono de engranaje).
2. Entra a **Idioma de salida** (*Output Language*).
3. Selecciona la variante deseada (**Español (Latinoamérica)**, **Español (México)** o **Español (España)**) y guarda.
4. Este ajuste aplica a todo el cuaderno: chat escrito, tarjetas de Studio y resúmenes de audio nuevos.

## Paso 3: Qué pasa con los PDFs escaneados

NotebookLM ejecuta reconocimiento óptico de caracteres (OCR) automático sobre PDFs escaneados como imagen. Como la calidad depende del archivo original, conviene comprobar la lectura antes de generar el audio:

1. Haz clic sobre el nombre del PDF en el panel izquierdo de **Fuentes**.
2. Revisa el texto extraído en la vista previa central.
3. Si ves palabras cortadas o columnas mezcladas por baja resolución, inclinación o letra manuscrita, pasa el archivo por un OCR dedicado (o reescanea a 300 DPI) antes de continuar.

## Paso 4: Personaliza el enfoque antes de generar

1. En el panel derecho **Studio**, ubica la tarjeta **Resumen de audio** (*Audio Overview*).
2. Pulsa **Personalizar** antes de hacer clic en *Generar*.
3. Escribe una guía concreta, por ejemplo: *"Enfócate en los cinco puntos prácticos del capítulo 3, explica cada término técnico con un ejemplo cotidiano y mantén la charla en español de México"*.
4. Haz clic en **Generar** y espera entre 2 y 4 minutos. Al finalizar puedes reproducirlo o descargarlo desde el menú de tres puntos.

## Qué hacer si el resumen de audio sale en inglés

Si cambiaste el idioma pero el audio sigue saliendo en inglés, revisa estas tres causas frecuentes:

1. **Generaste el audio antes del cambio:** modificar el idioma de salida no traduce un episodio ya creado. Abre el menú del reproductor en Studio, elige **Eliminar**, verifica el ajuste y vuelve a generarlo.
2. **Todas tus fuentes están en inglés:** cuando subes varios PDFs en inglés y dejas vacío **Personalizar**, el modelo puede volver al inglés por inercia. Regenera escribiendo en **Personalizar**: *"Hablen exclusivamente en español, traduciendo los conceptos de las fuentes"*.
3. **Cambio sin guardar en caché:** recarga la pestaña después de cambiar el **Idioma de salida** y confirma en Configuración que tu variante siga seleccionada.

## Errores comunes y casos límite

### Errores comunes al generar el audio
- **Dejar activas fuentes que no corresponden:** desmarca en la barra izquierda las casillas de los archivos que no deben entrar en ese episodio específico.
- **Subir PDFs con contraseña:** los documentos cifrados bloquean la indexación; retira la contraseña antes de importarlos.
- **Saturar de órdenes contradictorias:** pedir formatos incompatibles en **Personalizar** suele acortar el guion o dejar temas fuera.

### Casos límite a considerar
- **Duración extendida y modo interactivo:** opciones como el formato extendido (*Longer*) o las interrupciones de voz en vivo pueden quedar limitadas únicamente al inglés según disponibilidad regional.
- **Tablas numéricas densas:** el audio resume bien tendencias y conclusiones, pero no reemplaza la lectura directa cuando necesitas validar cifras exactas por fila.

## Preguntas frecuentes (FAQ)

### ¿Cuántas fuentes acepta NotebookLM en un mismo cuaderno?
En el plan gratuito permite hasta 50 fuentes por cuaderno, con un tope de 500,000 palabras o 200 MB por archivo. En NotebookLM Plus el límite sube a 300 fuentes o más según el plan.

### ¿NotebookLM puede generar audio en español usando fuentes en inglés?
Sí. Configura el **Idioma de salida** en español y, si todas tus fuentes están en inglés, añade una indicación explícita de idioma dentro de **Personalizar** antes de pulsar Generar.

### ¿Lee archivos PDF escaneados o solo texto seleccionable?
Incluye OCR multimodal capaz de extraer texto de PDFs escaneados. En documentos antiguos, torcidos o con letra manuscrita conviene abrir la fuente en el panel izquierdo para comprobar que la extracción fue limpia.

### ¿Puedo descargar el resumen de audio para oírlo sin conexión?
Sí. Desde el menú de tres puntos junto al reproductor en Studio puedes seleccionar **Descargar** y guardar el archivo de audio en tu equipo o teléfono.

### ¿NotebookLM inventa datos durante la conversación?
El sistema trabaja anclado a las fuentes del cuaderno y no consulta la web al azar. Aun así, si subes un documento con datos erróneos o fallos de OCR, el audio reproducirá esa información.

## Fuentes e Imágenes

### Fuentes de información
- Sitio oficial de NotebookLM: [notebooklm.google.com](https://notebooklm.google.com)
- Centro de ayuda oficial de NotebookLM: [support.google.com/notebooklm](https://support.google.com/notebooklm)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`Artificial Neural Network with Chip`):** Autor: mikemacmarketing / Liam Huang · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Artificial_Neural_Network_with_Chip.png) · Licencia: **CC BY 2.0**.
