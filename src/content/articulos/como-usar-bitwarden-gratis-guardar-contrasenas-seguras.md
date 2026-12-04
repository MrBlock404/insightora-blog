---
title: "Cómo usar Bitwarden gratis para guardar contraseñas seguras"
description: "Guía práctica para configurar Bitwarden gratis, importar tus claves del navegador y activar la verificación en dos pasos sin pagar suscripción."
category: "Herramientas"
publishedAt: "2026-12-04"
readingTime: "5 min"
image: "https://upload.wikimedia.org/wikipedia/commons/f/f2/Bitwarden_Desktop_2024.12.1_screenshot.webp"
---

Guardar todas tus contraseñas en el navegador o repetir la misma clave en diez servicios distintos es uno de los riesgos más comunes al navegar. Con **Bitwarden gratis** puedes centralizar tus accesos en una bóveda cifrada sin pagar suscripción mensual. Si alguien accede a una sola cuenta filtrada, puede probar esa misma combinación en tu correo, tu banco o tus redes sociales en cuestión de segundos; un gestor de código abierto elimina ese problema.

Bitwarden cifra tu bóveda en tu propio dispositivo antes de sincronizarla en la nube, y su plan gratuito incluye dispositivos ilimitados. Si te interesa reforzar también tu flujo de trabajo digital, puedes revisar nuestras guías en [Herramientas](/categoria/herramientas/) o aprender [cómo automatizar tareas en local con n8n](/articulos/como-instalar-usar-n8n-gratis-local-automatizar-tareas/).

## Qué incluye el plan gratuito de Bitwarden frente a otros gestores

| Característica | Bitwarden (Gratis) | Gestor del navegador (Chrome/Edge) | LastPass (Gratis) |
| :--- | :--- | :--- | :--- |
| **Dispositivos sincronizados** | Ilimitados (PC, móvil, tablet) | Solo dentro del mismo navegador | Solo un tipo (PC o móvil) |
| **Código abierto y auditado** | Sí (auditorías públicas anuales) | No | No |
| **Cifrado de conocimiento cero** | Sí (AES-256 + PBKDF2 / Argon2) | Depende de la cuenta del sistema | Sí |
| **Generador de contraseñas** | Incluido (claves y frases) | Básico | Incluido |
| **Compartir contraseñas** | Hasta con 1 persona (Organización) | No | Limitado |

![Logotipo horizontal de Bitwarden, gestor de contraseñas de código abierto](https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Bitwarden_Logo_Horizontal_Blue.svg/1280px-Bitwarden_Logo_Horizontal_Blue.svg.png)

## Paso 1: Crear tu cuenta y elegir una contraseña maestra sólida

1. Entra a [vault.bitwarden.com](https://vault.bitwarden.com/) y selecciona **Crear cuenta**.
2. Usa un correo electrónico activo al que tengas acceso permanente.
3. Crea una **contraseña maestra** que no uses en ningún otro sitio. Lo más recomendable es una frase de cuatro o cinco palabras aleatorias separadas por guiones (por ejemplo, `cafe-montana-reloj-azul-74`), fácil de recordar para ti pero prácticamente imposible de adivinar por fuerza bruta.

**Importante:** Bitwarden utiliza cifrado de conocimiento cero. Si olvidas tu contraseña maestra, ni el equipo de soporte puede recuperarla; anótala en un papel físico y guárdala en un lugar seguro de tu casa.

## Paso 2: Importar tus contraseñas desde Chrome, Edge o Firefox

No tienes que escribir tus claves una por una. Puedes migrar todo en menos de dos minutos:

1. En Chrome actual, ve a **Gestor de contraseñas de Google > Configuración > Exportar contraseñas** y descarga el archivo `.csv`. En **Microsoft Edge**, entra a `edge://wallet/passwords` (o **Configuración > Perfiles > Contraseñas > ... > Exportar contraseñas**), y en **Firefox**, entra a **Ajustes > Privacidad y seguridad > Contraseñas guardadas > Exportar inicios de sesión**.
2. Abre tu bóveda web en [vault.bitwarden.com](https://vault.bitwarden.com/), entra a **Herramientas > Importar datos**.
3. Selecciona el formato exacto de tu navegador (por ejemplo, *Chrome (csv)* o *Firefox (csv)*), sube el archivo y haz clic en **Importar datos**.
4. **Borra el archivo `.csv` de tu computadora** inmediatamente después de importar, ya que ese archivo guarda tus contraseñas en texto plano sin cifrar.

## Paso 3: Instalar la extensión y desactivar el guardado del navegador

1. Instala la extensión oficial desde [bitwarden.com/download/](https://bitwarden.com/download/) en tu navegador (Chrome, Firefox, Edge o Safari) y la app en tu teléfono (Android o iOS).
2. En la configuración de tu navegador, desactiva la opción **"Ofrecer guardar contraseñas"** para que no haya conflictos ni ventanas duplicadas al iniciar sesión.
3. Activa el **autocompletado** en Bitwarden: cuando entres a un sitio guardado, puedes rellenar usuario y contraseña con el atajo `Ctrl + Shift + L` (en Windows/Linux) o `Cmd + Shift + L` (en Mac).

![Ilustración de computadora portátil bloqueada representando seguridad digital](https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Locked_Laptop_Screen_Cartoon.svg/1280px-Locked_Laptop_Screen_Cartoon.svg.png)

## Paso 4: Generar contraseñas únicas y guardar cuentas nuevas

1. Cuando te registres en un sitio nuevo, abre la extensión de Bitwarden y entra a la pestaña **Generador**.
2. Configura una longitud mínima de **16 caracteres** con mayúsculas, minúsculas, números y símbolos, o elige **Frase de contraseña** (4 a 5 palabras aleatorias) si necesitas teclearla manualmente en un televisor o consola.
3. Crea el nuevo elemento en tu bóveda (**+ Nuevo > Inicio de sesión**), pega la contraseña generada y guarda la URL exacta del sitio.

## Paso 5: Activar el inicio de sesión en dos pasos (2FA)

Tu bóveda concentra todas tus claves, así que proteger el acceso con un segundo factor es obligatorio:

1. En la bóveda web, entra a **Ajustes > Seguridad > Inicio de sesión en dos pasos**.
2. Elige **Aplicación de autenticación** (compatible con Google Authenticator, Ente Auth o Aegis) o una llave física/passkey FIDO2.
3. Escanea el código QR desde tu teléfono, introduce el código de 6 dígitos y guarda el **código de recuperación** en un papel físico fuera de Bitwarden (nunca lo guardes únicamente dentro de la propia bóveda, o podrías quedar bloqueado si pierdes tu teléfono).

## Errores comunes al empezar con Bitwarden

- **Guardar la contraseña maestra dentro de un archivo de texto en el escritorio:** si alguien accede a tu equipo, tendrá acceso directo a toda tu bóveda.
- **No hacer respaldo periódico:** desde **Herramientas > Exportar bóveda**, puedes descargar una copia cifrada (`.json` protegido con contraseña) cada par de meses.
- **Usar la misma contraseña en cuentas antiguas:** aprovecha el generador integrado para ir cambiando poco a poco las claves de tus cuentas más sensibles (correo principal, bancos y redes).

## Preguntas frecuentes (FAQ)

### ¿Bitwarden gratis tiene límite de contraseñas guardadas?
No. Puedes almacenar una cantidad ilimitada de contraseñas, notas seguras, tarjetas e identidades en el plan gratuito.

### ¿Qué pasa si Bitwarden cierra o falla su servidor?
La aplicación guarda una copia cifrada en caché en tus dispositivos, por lo que puedes seguir consultando tus contraseñas sin conexión. Además, puedes exportar tu bóveda en cualquier momento.

### ¿Vale la pena pasar al plan Premium?
El plan gratuito cubre el 95% de las necesidades personales. El plan Personal Premium ($19.80 USD al año, equivalentes a $1.65 USD/mes) añade 5 GB de almacenamiento cifrado, autenticador TOTP integrado, soporte para llaves físicas FIDO2 y reportes de salud de bóveda.

## Fuentes e Imágenes

### Fuentes de información
- Documentación oficial de inicio rápido de Bitwarden: [bitwarden.com/help/getting-started-webvault/](https://bitwarden.com/help/getting-started-webvault/)
- Guía oficial para importar datos a Bitwarden: [bitwarden.com/help/import-data/](https://bitwarden.com/help/import-data/)
- Guía oficial de verificación en dos pasos (2FA): [bitwarden.com/help/setup-two-step-login/](https://bitwarden.com/help/setup-two-step-login/)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`Bitwarden Desktop 2024.12.1 screenshot`):** Autor: VulcanSphere / Bitwarden Inc. · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bitwarden_Desktop_2024.12.1_screenshot.webp) · Licencia: **GPLv3**.
- **Logotipo Bitwarden (`Bitwarden Logo Horizontal Blue`):** Autor: Bitwarden Inc. · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bitwarden_Logo_Horizontal_Blue.svg) · Licencia: **GPLv3**.
- **Seguridad en laptop (`Locked Laptop Screen Cartoon`):** Autor: Free Clip Art · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Locked_Laptop_Screen_Cartoon.svg) · Licencia: **CC BY-SA 4.0**.
