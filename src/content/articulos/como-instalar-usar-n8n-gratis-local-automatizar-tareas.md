---
title: "Cómo instalar y usar n8n gratis en local para automatizar tareas diarias"
description: "Aprende a instalar n8n gratis en tu computadora con Docker o Node.js, crea tu primer flujo automático y evita los errores más comunes."
category: "IA y Productividad"
publishedAt: "2026-12-03"
readingTime: "9 min"
image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Desk-laptop-working-technology_%2824299511976%29.jpg/1280px-Desk-laptop-working-technology_%2824299511976%29.jpg"
---

Pagar veinte o treinta dólares al mes por conectar dos aplicaciones que ya usas todos los días se vuelve pesado muy rápido. Si alguna vez probaste Zapier o Make, sabes cómo funciona el límite: empiezas con un par de tareas sencillas y, en cuanto tu flujo corre varias veces al día, el plan gratuito se queda corto.

Ahí es donde entra **n8n gratis en local**. Al instalarlo directamente en tu computadora (o en un servidor propio), desaparece el límite artificial de ejecuciones mensuales. Puedes encadenar correos, hojas de cálculo, bots de Telegram o modelos de inteligencia artificial sin pagar una suscripción por cada tarea ejecutada.

## Qué es n8n y por qué su versión local es gratuita

n8n es una plataforma de automatización de flujos de trabajo (*workflow automation*) bajo licencia *fair-code* (Sustainable Use License). Su modelo es directo:

- **n8n Cloud:** ellos alojan el servidor, se encargan de las actualizaciones y te cobran según el volumen de ejecuciones mensuales.
- **n8n Self-Hosted (local o en VPS):** descargas el software oficial y lo ejecutas en tu propio equipo. No hay límite de flujos activos ni de ejecuciones; el único límite es la memoria RAM y el procesador de tu máquina.

Esto no significa que sea una versión recortada. Tienes acceso al editor visual de nodos, webhooks, programación por horarios (*Cron*), código JavaScript/Python integrado y nodos nativos para conectar APIs o modelos de lenguaje.

## Comparativa rápida: n8n local vs. n8n Cloud vs. Zapier

| Característica | n8n en local (PC / Docker) | n8n Cloud | Zapier (Plan gratuito) |
| :--- | :--- | :--- | :--- |
| **Costo mensual** | \$0 | Desde ~20 EUR/mes | \$0 (con límites estrictos) |
| **Límite de ejecuciones** | Ilimitadas (según tu hardware) | Según plan contratado | 100 tareas/mes |
| **Privacidad de datos** | Total (todo corre en tu equipo) | En servidores de n8n | En servidores de Zapier |
| **Disponibilidad 24/7** | Solo mientras tu PC esté encendida | Siempre activo | Siempre activo |
| **Curva inicial** | Media (requiere terminal básica) | Baja | Muy baja |

![Laptop en escritorio de trabajo preparada para configurar flujos automáticos](https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Laptop_on_desk_book_stacks_%28Unsplash%29.jpg/1280px-Laptop_on_desk_book_stacks_%28Unsplash%29.jpg)

## Requisitos previos antes de empezar

No necesitas una computadora de gama alta. Con 4 GB de RAM libres y conexión a internet para descargar las dependencias es suficiente. Tienes dos caminos oficiales para instalarlo en tu equipo:

1. **Con Docker Desktop (recomendado):** aísla n8n del resto de tu sistema, evita conflictos de versiones de Node.js y hace que actualizar o respaldar tus flujos sea cuestión de un par de comandos.
2. **Con Node.js (npm):** más rápido si ya tienes Node.js instalado y solo quieres probar la interfaz en cinco minutos.

## Método 1: Instalar n8n gratis con Docker (Paso a paso)

Este es el método que recomienda la documentación oficial de n8n para evitar problemas con dependencias del sistema operativo (Windows, macOS o Linux).

1. **Instala Docker Desktop** desde su sitio oficial y ábrelo hasta que indique que el motor está en ejecución.
2. **Abre tu terminal** (PowerShell en Windows, Terminal en macOS o Linux) y crea un volumen persistente para que tus flujos y credenciales no se borren al cerrar el contenedor:
   ```bash
   docker volume create n8n_data
   ```
3. **Descarga y arranca n8n** ejecutando el comando oficial:
   ```bash
   docker run -d --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
   ```
4. **Entra al editor visual** abriendo tu navegador en `http://localhost:5678`. La primera vez te pedirá crear una cuenta local (nombre, correo y contraseña); esos datos se guardan únicamente en tu equipo.

**Consejo práctico:** si reinicias tu computadora, el contenedor no siempre arranca solo. Puedes iniciarlo de nuevo con `docker start n8n` o añadir la bandera `--restart unless-stopped` cuando lo crees.

![Contenedor Docker ejecutándose en entorno local para automatización](https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Starting_the_Docker_container..png/1280px-Starting_the_Docker_container..png)

## Método 2: Instalar n8n con Node.js (sin Docker)

Si prefieres no instalar Docker y ya trabajas con Node.js (versión LTS recomendada):

1. Verifica tu versión en la terminal con `node -v`.
2. Instala n8n de forma global:
   ```bash
   npm install n8n -g
   ```
3. Inicia el servidor local:
   ```bash
   n8n start
   ```
4. Abre `http://localhost:5678` en tu navegador.

La desventaja de este método es que, si actualizas Node.js más adelante, a veces hay que recompilar paquetes nativos. Para uso continuo, Docker sigue siendo más limpio.

## Tu primer flujo útil en 10 minutos: resumen diario por Telegram

Para comprobar que todo funciona sin complicarte con OAuth de Google desde el primer día, un excelente primer proyecto es un **recordatorio o resumen diario automático**:

1. **Nodo Trigger (`Schedule Trigger`):** configúralo para que se dispare todos los días a las 8:00 AM.
2. **Nodo de datos (`HTTP Request`):** consulta una API pública gratuita (por ejemplo, el tipo de cambio del día o el clima de tu ciudad en formato JSON).
3. **Nodo de formato (`Edit Fields` / `Set`):** toma solo los dos o tres campos que te interesan para no recibir un bloque gigante de texto.
4. **Nodo de salida (`Telegram`):** crea un bot en segundos con `@BotFather` en Telegram, pega el token en las credenciales de n8n y envía el mensaje formateado a tu chat personal.

Cuando hagas clic en **Execute workflow**, verás cómo cada nodo pasa los datos al siguiente y recibes el mensaje en tu teléfono en menos de dos segundos.

## Errores comunes al usar n8n en local (y cómo evitarlos)

- **Olvidar que tu PC debe estar encendida:** si apagas tu laptop por la noche, los flujos programados para la madrugada no correrán hasta que la enciendas. Si necesitas disponibilidad 24/7, el siguiente paso natural es mover ese mismo `docker-compose.yml` a un VPS económico.
- **No respaldar el volumen `n8n_data`:** todas tus credenciales y flujos viven ahí. Exporta tus flujos importantes como archivos `.json` de vez en cuando (menú superior derecho > *Download*).
- **Exponer `localhost:5678` sin HTTPS para Webhooks externos:** servicios como Stripe, GitHub o WhatsApp necesitan una URL pública con `https://` para enviarte notificaciones. En local puedes usar túneles temporales para pruebas, pero en producción conviene usar un dominio con certificado SSL mediante Caddy o Nginx.

![Rack de servidores para quienes deciden migrar su instancia local a la nube](https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Servers_in_a_Rack.jpg/1280px-Servers_in_a_Rack.jpg)

## Preguntas frecuentes (FAQ)

### ¿n8n en local es realmente gratis para siempre?
Sí. La edición *Community* autoalojada no tiene límite de tiempo ni de ejecuciones. Solo pagarías si decides contratar su servicio en la nube (n8n Cloud) o si alquilas un servidor externo (VPS) para tenerlo encendido las 24 horas.

### ¿Puedo conectar modelos de IA como Gemini u OpenAI en n8n local?
Sí. n8n incluye nodos nativos de IA y soporte para LangChain. Solo necesitas tu propia clave de API (o incluso conectar un modelo local como Ollama corriendo en tu misma computadora para gastar cero en APIs).

### ¿Qué pasa si ya tengo flujos en Zapier?
No hay una importación automática de un clic, pero la lógica es idéntica: un disparador (*Trigger*) seguido de acciones (*Nodes*). Replicar un flujo de Zapier en n8n suele tomar entre 10 y 20 minutos.

## Fuentes e Imágenes

### Fuentes de información
- Documentación oficial de n8n sobre alojamiento propio: [docs.n8n.io/hosting/](https://docs.n8n.io/hosting/)
- Guía oficial de instalación de n8n con Docker: [docs.n8n.io/hosting/installation/docker/](https://docs.n8n.io/hosting/installation/docker/)
- Guía oficial de instalación de n8n con npm / Node.js: [docs.n8n.io/hosting/installation/npm/](https://docs.n8n.io/hosting/installation/npm/)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`Desk-laptop-working-technology`):** Autor: usuario en Flickr (dominio público) · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Desk-laptop-working-technology_(24299511976).jpg) · Licencia: **CC0 (Dominio Público)**.
- **Laptop en escritorio (`Laptop on desk book stacks`):** Autor: Freddie Marriage (Unsplash) · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Laptop_on_desk_book_stacks_(Unsplash).jpg) · Licencia: **CC0 (Dominio Público)**.
- **Contenedor Docker (`Starting the Docker container`):** Autor: Alex (Wikimedia Commons) · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Starting_the_Docker_container..png) · Licencia: **CC BY-SA 4.0**.
- **Servidores en rack (`Servers in a Rack`):** Autor: Abig (Wikimedia Commons) · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Servers_in_a_Rack.jpg) · Licencia: **CC BY-SA 3.0**.
