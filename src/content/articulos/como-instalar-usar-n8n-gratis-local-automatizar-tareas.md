---
title: "Cómo instalar y usar n8n gratis en local (Docker, zona horaria, respaldos y flujo real)"
description: "Guía técnica verificable para instalar n8n en tu equipo con Docker o Node.js, configurar zona horaria y respaldos con clave de cifrado, y decidir cuándo conviene local vs. VPS."
category: "IA y Productividad"
publishedAt: "2026-12-03"
readingTime: "11 min"
image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Desk-laptop-working-technology_%2824299511976%29.jpg/1280px-Desk-laptop-working-technology_%2824299511976%29.jpg"
---

Pagar veinte o treinta dólares al mes por conectar dos aplicaciones que ya usas todos los días se vuelve pesado muy rápido. Sin embargo, instalar **n8n gratis en local** tampoco es magia ni es "ilimitado en todo": depende de tu hardware, de cómo configures la zona horaria, de las APIs externas que conectes y de los respaldos de tu clave de cifrado.

Esta guía cubre la instalación real con Docker y Node.js, las configuraciones que la mayoría de tutoriales omite (`TZ`, telemetría y respaldo cifrado) y una matriz clara para saber cuándo te conviene correrlo en tu computadora y cuándo es mejor un VPS.

## Qué es n8n y qué significa realmente "gratis e ilimitado"

n8n es una plataforma de automatización (*workflow automation*) bajo licencia *fair-code* (**Sustainable Use License**):

* **Qué sí es ilimitado:** En la versión *Community Edition* autoalojada (local o en VPS) no existe el límite mensual de ejecuciones ni de flujos activos de los planes Cloud.
* **Qué sí tiene límites:** Tu memoria RAM, procesador, concurrencia, disponibilidad (si apagas la PC, los flujos se detienen) y los límites propios de las APIs que conectes (Gmail, OpenAI, Telegram, etc.).
* **Restricción de licencia:** Puedes usar n8n gratis para automatizaciones internas o personales, pero no puedes revenderlo como una plataforma SaaS donde terceros creen sus propios flujos sin una licencia comercial de n8n.

## Comparativa honesta: n8n local vs. n8n Cloud vs. Zapier

*Nota: Precios y límites consultados en páginas oficiales de n8n y Zapier; una ejecución completa de n8n (que puede incluir 10 nodos) no equivale necesariamente a 1 tarea de Zapier.*

| Característica | n8n en local (PC / Docker) | n8n Cloud (Starter) | Zapier (Plan Free) |
| :--- | :--- | :--- | :--- |
| **Costo mensual** | \$0 (solo tu equipo/luz) | Desde 20 EUR/mes (facturación anual) | \$0 |
| **Capacidad incluida** | Sin límite de plataforma; limitado por tu hardware | 2,500 ejecuciones/mes | 100 tareas/mes |
| **Control de datos** | Mayor control local (sujeto a telemetría e integraciones externas) | Servidores administrados por n8n | Servidores de Zapier |
| **Disponibilidad 24/7** | Solo mientras tu PC esté encendida | Siempre activo | Siempre activo |

> **Aclaración importante sobre privacidad:** Ejecutar n8n en local **no** significa privacidad absoluta por defecto. n8n recopila telemetría anónima básica si no la desactivas (`N8N_DIAGNOSTICS_ENABLED=false`) y, cada vez que conectas Gmail, Telegram u OpenAI, los datos necesarios viajan a esos proveedores.

![Laptop en escritorio de trabajo preparada para configurar flujos automáticos](https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Laptop_on_desk_book_stacks_%28Unsplash%29.jpg/1280px-Laptop_on_desk_book_stacks_%28Unsplash%29.jpg)

## ¿Cuándo conviene instalar n8n en local y cuándo no?

| Escenario | Recomendación | Por qué |
| :--- | :--- | :--- |
| **Aprender automatización y probar nodos** | **Local** | Cero costo y control total de pruebas |
| **Automatizaciones personales ocasionales** | **Local** | Corren cuando enciendes tu computadora |
| **Modelos de IA locales (ej. Ollama)** | **Local** | Aprovechas tu propia GPU/RAM sin pagar tokens |
| **Flujos que requieren disponibilidad 24/7 (webhooks, bots)** | **VPS** | Un servidor económico (~5 USD/mes) no se apaga ni suspende |
| **Automatizaciones críticas de negocio** | **VPS o n8n Cloud** | Requieren respaldos automáticos, SSL y monitoreo |

## Requisitos orientativos

Para pruebas ligeras y unos pocos flujos simultáneos, **4 GB de RAM libres** suelen ser suficientes como punto de partida. Si vas a procesar archivos grandes, múltiples ejecuciones paralelas o nodos de IA, necesitarás más memoria.

## Método 1: Instalar n8n con Docker (con zona horaria y reinicio automático)

La documentación oficial recomienda Docker porque aísla dependencias y facilita respaldos y actualizaciones.

1. Instala y abre **Docker Desktop** hasta que el motor esté activo.
2. Crea un volumen persistente para no perder flujos ni credenciales al actualizar:
   ```bash
   docker volume create n8n_data
   ```
3. Arranca el contenedor incluyendo tu zona horaria (`TZ` y `GENERIC_TIMEZONE`, por ejemplo `America/Mexico_City`) y reinicio automático:
   ```bash
   docker run -d --name n8n \
     --restart unless-stopped \
     -p 127.0.0.1:5678:5678 \
     -e GENERIC_TIMEZONE="America/Mexico_City" \
     -e TZ="America/Mexico_City" \
     -e N8N_DIAGNOSTICS_ENABLED=false \
     -v n8n_data:/home/node/.n8n \
     docker.n8n.io/n8nio/n8n
   ```
   *(Fíjate en `127.0.0.1:5678:5678`: así solo es accesible desde tu computadora y evitas exponer la instancia en tu red local).*
4. Abre `http://localhost:5678` en tu navegador y crea tu cuenta local.

![Contenedor Docker ejecutándose en entorno local para automatización](https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Starting_the_Docker_container..png/1280px-Starting_the_Docker_container..png)

## Método 2: Instalar n8n con Node.js (sin Docker)

Si ya tienes Node.js LTS instalado:

```bash
node -v
npm install n8n -g
n8n start
```

Luego entra a `http://localhost:5678`. Para uso continuo a largo plazo, Docker sigue siendo más estable frente a actualizaciones del sistema.

## Primer flujo reproducible: resumen diario por Telegram

Para validar que tu instalación y tu zona horaria funcionan de verdad:

1. **Schedule Trigger:** Configúralo a las `08:00`. Como ya definiste `GENERIC_TIMEZONE` en Docker, se ejecutará en tu hora local.
2. **HTTP Request:** Haz un `GET` a una API pública sin clave (por ejemplo `https://api.open-meteo.com/v1/forecast?latitude=19.43&longitude=-99.13&current_weather=true`). Devuelve un JSON con `current_weather.temperature`.
3. **Edit Fields (Set):** Crea un campo `resumen` con la expresión:
   `Temperatura actual: {{ $json.current_weather.temperature }} °C`
4. **Telegram (Send a Text Message):**
   - Crea tu bot con `@BotFather` para obtener el **Bot Token**.
   - Escríbele un "Hola" a tu bot y consulta `https://api.telegram.org/bot<TU_TOKEN>/getUpdates` en el navegador para copiar tu `chat.id` numérico.
   - Conecta ambos en el nodo de Telegram.
5. **Paso crítico que muchos olvidan:** Haz clic en **Execute workflow** para probarlo manualmente y luego **activa el interruptor *Active* (arriba a la derecha)**. Si no activas el flujo, el `Schedule Trigger` nunca correrá solo.

## Mantenimiento y copias de seguridad reales (no solo JSON)

Exportar tus flujos en JSON **no** respalda tus credenciales (tokens, llaves de API, OAuth), porque n8n las cifra usando una clave guardada en el volumen (`~/.n8n/config`).

* **Comprobar si está corriendo y ver logs:**
  ```bash
  docker ps
  docker logs -f n8n
  ```
* **Actualizar n8n sin perder datos:**
  ```bash
  docker pull docker.n8n.io/n8nio/n8n
  docker stop n8n && docker rm n8n
  # Vuelve a ejecutar el comando docker run original usando el mismo volumen n8n_data
  ```
* **Respaldo completo recuperable:** Respalda el volumen `n8n_data` completo (incluyendo la base de datos SQLite y tu `N8N_ENCRYPTION_KEY`), no únicamente los archivos `.json` de los workflows.

## Fuentes e Imágenes

### Fuentes oficiales consultadas
* Documentación oficial de n8n — Self-hosting con Docker, variables `GENERIC_TIMEZONE` / `TZ` y respaldos: [docs.n8n.io](https://docs.n8n.io/hosting/installation/docker/)
* Licencia de n8n (Sustainable Use License): [docs.n8n.io/sustainable-use-license](https://docs.n8n.io/sustainable-use-license/)
* Precios oficiales de n8n Cloud y Zapier Free: [n8n.io/pricing](https://n8n.io/pricing/) · [zapier.com/pricing](https://zapier.com/pricing)

### Créditos de imágenes (Wikimedia Commons)
* **Portada (`Desk-laptop-working-technology`):** Autor: StockSnap (Wikimedia Commons) · [Ver archivo](https://commons.wikimedia.org/wiki/File:Desk-laptop-working-technology_(24299511976).jpg) · Licencia: **CC0 1.0**.
* **Laptop en escritorio (`Laptop on desk book stacks`):** Autor: StockSnap / Unsplash (Wikimedia Commons) · [Ver archivo](https://commons.wikimedia.org/wiki/File:Laptop_on_desk_book_stacks_(Unsplash).jpg) · Licencia: **CC0 1.0**.
* **Contenedor Docker (`Starting the Docker container`):** Autor: Wikimedia Commons Contributor · [Ver archivo](https://commons.wikimedia.org/wiki/File:Starting_the_Docker_container..png) · Licencia: **CC BY-SA 4.0**.
