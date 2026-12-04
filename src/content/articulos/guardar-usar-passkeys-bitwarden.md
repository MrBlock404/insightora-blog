---
title: "Cómo guardar y usar passkeys en Bitwarden paso a paso"
description: "Configura claves de acceso (passkeys) en Bitwarden para iniciar sesión sin contraseñas y sincronizarlas entre tus dispositivos."
category: "Herramientas"
publishedAt: "2026-12-04"
readingTime: "6 min"
image: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Two-factor_authentication_on_Wikimedia_as_of_2025_screenshot.webp"
---

Las claves de acceso (*passkeys*) reemplazan la contraseña tradicional por un par de llaves criptográficas que no se pueden adivinar ni robar mediante phishing. Saber **cómo guardar y usar passkeys en Bitwarden** te permite almacenar esas claves dentro de tu bóveda cifrada y usarlas en cualquier computadora o teléfono sin quedar atado a un solo fabricante.

Si aún no tienes tu bóveda configurada, empieza por nuestra guía de [cómo usar Bitwarden gratis](/articulos/como-usar-bitwarden-gratis-guardar-contrasenas-seguras/) o explora más en [Herramientas](/categoria/herramientas/).

## Dos cosas distintas: guardar passkeys vs. entrar a Bitwarden con passkey

| Uso | Qué hace | Disponible en plan gratis |
| :--- | :--- | :--- |
| **Guardar passkeys de terceros** | Almacena la passkey de Google, GitHub, Amazon, etc. dentro de Bitwarden | Sí |
| **Iniciar sesión en Bitwarden con passkey** | Te permite desbloquear tu propia bóveda usando una llave física o passkey | Sí (para desbloqueo/login compatible) |

## Paso 1: Activa el soporte de passkeys en la extensión

1. Instala o actualiza la extensión oficial de Bitwarden en tu navegador desde [bitwarden.com/download/](https://bitwarden.com/download/).
2. Cuando entres a un sitio compatible (como GitHub o Google) y elijas **Crear clave de acceso / Passkey**, la extensión de Bitwarden interceptará la ventana del navegador y te preguntará si deseas guardarla en tu bóveda.
3. Selecciona tu bóveda y haz clic en **Guardar passkey**.

## Paso 2: Inicia sesión sin contraseña usando tu passkey

1. La próxima vez que entres a ese sitio web, elige **Iniciar sesión con passkey**.
2. Bitwarden mostrará la clave guardada para ese dominio; selecciónala y confirma el acceso.
3. Al estar dentro de tu bóveda cifrada, la passkey se sincroniza automáticamente con tus demás dispositivos.

## Preguntas frecuentes (FAQ)

### ¿Qué pasa si un sitio todavía no acepta passkeys?
Puedes seguir usando tu contraseña larga generada por Bitwarden junto con verificación en dos pasos (2FA) hasta que el servicio adopte passkeys.

### ¿Puedo usar passkeys de Bitwarden en Android e iOS?
Sí. En Android 14+ e iOS 17+ puedes elegir Bitwarden como proveedor predeterminado de contraseñas y claves de acceso en los ajustes del sistema.

## Fuentes e Imágenes

### Fuentes de información
- Guía oficial de Bitwarden para autocompletar passkeys: [bitwarden.com/help/autofill-passkeys/](https://bitwarden.com/help/autofill-passkeys/)
- Guía oficial para iniciar sesión con passkeys en Bitwarden: [bitwarden.com/help/login-and-unlock-with-passkeys/](https://bitwarden.com/help/login-and-unlock-with-passkeys/)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`Two-factor authentication on Wikimedia as of 2025`):** Autor: VulcanSphere (captura) / Wikimedia Foundation (interfaz) · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Two-factor_authentication_on_Wikimedia_as_of_2025_screenshot.webp) · Licencia: **CC BY-SA 4.0**.
