---
title: "Cómo guardar y usar passkeys en Bitwarden paso a paso"
description: "Configura passkeys en Bitwarden, entiende la extensión PRF para descifrar tu bóveda, evita choques con Windows Hello o Chrome y haz respaldos JSON cifrados."
category: "Herramientas"
publishedAt: "2026-12-04"
readingTime: "5 min"
image: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Two-factor_authentication_on_Wikimedia_as_of_2025_screenshot.webp"
---

Las claves de acceso (*passkeys*) reemplazan la contraseña tradicional por un par de llaves criptográficas ligadas al dominio real de cada sitio, lo que bloquea el robo por phishing. Saber **cómo guardar y usar passkeys en Bitwarden** te permite centralizar esas credenciales en tu bóveda cifrada y sincronizarlas entre computadoras y teléfonos sin depender de un solo sistema operativo.

Si todavía no configuras tu cuenta, revisa primero nuestra guía de [cómo usar Bitwarden gratis para guardar contraseñas seguras](/articulos/como-usar-bitwarden-gratis-guardar-contrasenas-seguras/) o explora más tutoriales en [Herramientas](/categoria/herramientas/).

## Guardar passkeys de sitios frente a abrir Bitwarden con passkey

Bitwarden maneja dos flujos distintos con passkeys y conviene separarlos desde el principio:

| Función | Para qué sirve | Cómo descifra los datos | Requisitos clave |
| :--- | :--- | :--- | :--- |
| **Guardar passkeys de terceros** | Almacena accesos de Google, GitHub o Amazon en tu bóveda | Tu bóveda se abre con clave maestra o PIN | Extensión de Bitwarden (plan gratis incluido) |
| **Entrar a Bitwarden con passkey** | Inicia sesión y abre tu propia bóveda sin clave maestra | Usa la **extensión WebAuthn PRF** | Navegador Chromium + autenticador con PRF |

## Cómo funciona la extensión PRF para descifrar la bóveda

Una passkey estándar solo prueba tu identidad frente a un servidor, pero no entrega ninguna llave de cifrado local. Como Bitwarden cifra tu bóveda de extremo a extremo, autenticar no basta para leer tus contraseñas guardadas.

Para lograr un acceso completo sin contraseña maestra, Bitwarden emplea la extensión **WebAuthn PRF (*Pseudo-Random Function*)**. Al registrar una passkey en **Ajustes de cuenta > Seguridad > Inicio de sesión con passkeys** con la opción de descifrado activa (*Use for vault encryption*), el autenticador deriva de forma determinista una clave simétrica usando una sal criptográfica. Bitwarden utiliza esa clave para descifrar tu bóveda localmente.

Este descifrado mediante PRF requiere dos condiciones:

1. **Navegador basado en Chromium:** funciona en Google Chrome, Microsoft Edge o Brave. En Firefox o Safari el soporte de PRF puede quedar limitado a autenticación sin descifrado completo.
2. **Autenticador compatible con PRF:** funciona con llaves físicas FIDO2 recientes (como YubiKey serie 5), Windows Hello en Windows 11 o Touch ID en macOS dentro de Chromium. En Windows 10 suelen existir limitaciones de plataforma.

## Paso 1: Guarda passkeys de sitios web en Bitwarden

1. Instala la extensión oficial de Bitwarden desde [bitwarden.com/download/](https://bitwarden.com/download/) e inicia sesión.
2. Entra a **Ajustes > Notificaciones** en la extensión y confirma que esté activa la casilla **Preguntar para guardar y usar passkeys** (*Ask to save and use passkeys*).
3. En un servicio compatible (como GitHub o Google), entra a seguridad y pulsa **Agregar passkey**.
4. La extensión interceptará la petición y te permitirá guardarla en un elemento existente o crear uno nuevo con **Guardar passkey**.
5. En tu próximo acceso, pulsa **Iniciar sesión con passkey** y confirma desde la ventana de Bitwarden.

## Paso 2: Evita que Windows Hello, Chrome o iCloud intercepten el aviso

Es habitual que al pulsar crear passkey salten antes Windows Hello, el Gestor de contraseñas de Google o iCloud Keychain bloqueando a Bitwarden. Ajusta estos puntos según tu preferencia:

1. **Si quieres que Bitwarden gestione tus passkeys en escritorio:**
   - En Chrome, abre **Configuración > Autocompletar y contraseñas > Gestor de contraseñas de Google > Configuración** y desactiva el guardado automático y la opción **Usar Windows Hello al rellenar contraseñas** si interfiere.
   - Si usas *iCloud para Windows* o la extensión *iCloud Passwords* en Chrome/Edge, desmarca contraseñas o desactiva la extensión para evitar diálogos competidores.
2. **Si deseas usar Windows Hello o tu llave física en sitios concretos:**
   - Cuando salga el aviso de Bitwarden, pulsa **Usar navegador** en la parte inferior para ceder el turno al diálogo del sistema operativo.
   - Para no ver el aviso en bancos o portales concretos, añádelos en **Ajustes > Dominios excluidos** dentro de la extensión.
3. **En teléfonos:** en **Android 14+** y **iOS 17+** selecciona **Bitwarden** en los ajustes del sistema como proveedor de contraseñas y claves de acceso.

## Paso 3: Crea un respaldo JSON cifrado que incluya tus passkeys

Exportar tu bóveda en `.csv` **descarta todas tus passkeys**. Los datos criptográficos (`fido2Credentials`) solo se guardan en formato **JSON**.

1. Entra a [vault.bitwarden.com](https://vault.bitwarden.com/) y ve a **Herramientas > Exportar bóveda**.
2. Elige **`.json (Cifrado)`** y selecciona la variante adecuada:
   - **Restringido a la cuenta (*Account restricted*):** se cifra con la llave interna de esa cuenta exacta. Si borras la cuenta o pierdes acceso, no sirve en una cuenta nueva.
   - **Protegido con contraseña (*Password protected*):** te pide una contraseña de respaldo independiente. Es la opción recomendada porque puedes restaurarla en cualquier cuenta.
3. Guarda ese archivo `.json` en un medio seguro y anota su contraseña de exportación en papel junto con tu clave maestra.

## Errores comunes y casos límite

### Errores comunes con passkeys en Bitwarden
- **Guardar la passkey de entrada de Bitwarden dentro de la bóveda:** la passkey para abrir Bitwarden debe vivir fuera (llave USB, Windows Hello o iCloud Keychain), nunca dentro de la bóveda que intentas abrir.
- **Exportar solo en CSV:** perderás todas tus passkeys y notas seguras al restaurar.
- **Olvidar la clave maestra en papel:** si cambias de navegador sin tu autenticador PRF, necesitarás tu contraseña maestra y código 2FA.

### Casos límite a considerar
- **Firefox o navegadores sin PRF completo:** al iniciar sesión en Bitwarden web con passkey puede pedirte la contraseña maestra al final para descifrar la bóveda.
- **Portales con atestación estricta de hardware:** algunos bancos exigen llaves físicas FIDO2 certificadas; agrega esos sitios a **Dominios excluidos**.

## Preguntas frecuentes (FAQ)

### ¿Qué es la extensión PRF en las passkeys de Bitwarden?
Es una extensión de WebAuthn (*Pseudo-Random Function*) que permite a un autenticador compatible derivar una clave simétrica para descifrar tu bóveda al iniciar sesión en Bitwarden sin escribir la contraseña maestra en navegadores Chromium compatibles.

### ¿Sincronizar passkeys en Bitwarden tiene costo adicional?
No. Guardar y sincronizar passkeys de terceros en tu bóveda funciona gratis sin límite de dispositivos.

### ¿Cómo evito que Windows Hello o Chrome intercepten mis passkeys?
Activa **Preguntar para guardar y usar passkeys** en la extensión de Bitwarden y desactiva el uso de Windows Hello para relleno dentro del Gestor de contraseñas de Google en Chrome.

### ¿Qué respaldo conserva las passkeys guardadas en Bitwarden?
Debes exportar en **JSON cifrado protegido con contraseña** desde Herramientas > Exportar bóveda. Los archivos CSV no incluyen passkeys, y el JSON restringido a la cuenta no sirve si creas una cuenta nueva.

### ¿Puedo usar estas passkeys en Android y iPhone?
Sí. En Android 14+ e iOS 17+ puedes definir Bitwarden como proveedor de claves de acceso dentro de los ajustes de autocompletado del sistema.

## Fuentes e Imágenes

### Fuentes de información
- Guía oficial de Bitwarden para autocompletar passkeys: [bitwarden.com/help/autofill-passkeys/](https://bitwarden.com/help/autofill-passkeys/)
- Guía oficial para iniciar sesión con passkeys y PRF: [bitwarden.com/help/login-and-unlock-with-passkeys/](https://bitwarden.com/help/login-and-unlock-with-passkeys/)
- Documentación oficial sobre exportación cifrada: [bitwarden.com/help/encrypted-export/](https://bitwarden.com/help/encrypted-export/)

### Créditos de imágenes (Wikimedia Commons)
- **Portada (`Two-factor authentication on Wikimedia as of 2025`):** Autor: VulcanSphere (captura) / Wikimedia Foundation (interfaz) · [Ver archivo en Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Two-factor_authentication_on_Wikimedia_as_of_2025_screenshot.webp) · Licencia: **CC BY-SA 4.0**.
