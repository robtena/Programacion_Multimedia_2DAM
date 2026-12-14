# Guía de migración a Firebase y despliegue en Android con Capacitor (`gasApp`)

Documentación del proceso para conectar la aplicación Ionic/Angular **`gasApp`** a un nuevo proyecto de Firebase (`DemoAppPostigo`) y empaquetarla como aplicación Android para **Android Studio** usando **Capacitor**.

---

## 1. Configuración del proyecto en Firebase Console

1. Se crea el proyecto **`DemoAppPostigo`** en [Firebase Console](https://console.firebase.google.com/).
2. En el menú lateral se accede a **Authentication** y se pulsa **Comenzar**:

   ![Pantalla inicial de Authentication en Firebase](./images/01-auth-comenzar.jpg)

3. En **Método de acceso** (*Sign-in method*) se habilita el proveedor **Correo electrónico/contraseña** para permitir el registro y login de usuarios:

   ![Proveedor Correo electrónico/contraseña habilitado](./images/02-auth-habilitado.jpg)

4. En el menú lateral se accede a **Firestore** y se crea la base de datos en **modo de prueba** (la aplicación utiliza la colección `posts` con los campos `title` y `details`).
5. En **Descripción general del proyecto → Agregar app → Web (`</>`)** se registra la aplicación web y se obtiene el objeto `firebaseConfig`.

---

## 2. Conexión de la app Ionic/Angular al nuevo Firebase

En `src/environments/environment.ts` y `src/environments/environment.prod.ts` se sustituye únicamente el bloque `firebaseConfig` por las credenciales del nuevo proyecto (`demoapppostigo`).

> **¿Por qué no se pega `import { initializeApp }` ni `const app = initializeApp(firebaseConfig)`?**
> Porque `src/main.ts` ya se encarga de inicializar Firebase, Auth y Firestore al arrancar Angular mediante `provideFirebaseApp(() => initializeApp(environment.firebaseConfig))`, `provideAuth(() => getAuth())` y `provideFirestore(() => getFirestore())`. Los archivos `environment*.ts` solo almacenan la configuración.

---

## 3. Comprobación de la app Web

Para arrancar el servidor de desarrollo se ejecuta:

```powershell
npm start
```

* **Qué hace**: ejecuta `ng serve` (definido en `package.json`) y levanta la app en `http://localhost:4200/`. No abre Chrome automáticamente; hay que acceder manualmente a esa URL (o usar `npx ng serve --open`).
* **Verificación**: tras registrarse en la web, el usuario aparece en **Authentication → Usuarios** y las tareas creadas/editadas/eliminadas se reflejan en **Firestore → `posts`**.

![Usuario registrado en Authentication](./images/03-auth-usuario.png)

---

## 4. Generación de la app Android con Capacitor

El proyecto ya incluye `@capacitor/core` (`7.4.4`) y `capacitor.config.ts` (`webDir: 'www'`), por lo que se puede generar el proyecto de Android Studio reutilizando la misma interfaz y lógica web.

### 4.1. Configurar el identificador de la app
En `capacitor.config.ts`, cambia `appId` (por defecto `io.ionic.starter`) por el identificador único de tu app (por ejemplo `com.postigo.gasapp`). Este mismo ID se usará al registrar la app Android en Firebase.

### 4.2. Scripts a ejecutar y por qué

1. **Instalar el soporte de Android para Capacitor**:
   ```powershell
   npm install @capacitor/android@7.4.4
   ```
   *Por qué*: `package.json` incluye `@capacitor/core` y `@capacitor/cli` en la versión `7.4.4`, pero no el paquete de la plataforma Android. Instalar la misma versión evita incompatibilidades entre paquetes de Capacitor.

2. **Compilar la aplicación web**:
   ```powershell
   npx ng build
   ```
   *Por qué*: genera la versión compilada de la app Ionic/Angular dentro de la carpeta `www/` (el `webDir` indicado en `capacitor.config.ts`), que es lo que Capacitor empaquetará dentro de la app Android.

3. **Crear el proyecto nativo de Android**:
   ```powershell
   npx cap add android
   ```
   *Por qué*: crea la carpeta `android/` con toda la estructura de proyecto Gradle lista para abrir en Android Studio y copia dentro los archivos web de `www/`.

4. **Registrar la app Android en Firebase Console**:
   * En `DemoAppPostigo` → **Descripción general del proyecto → Agregar app → Android**, introduce el `appId` definido en `capacitor.config.ts`.
   * Descarga `google-services.json` y colócalo en `android/app/google-services.json`.

5. **Abrir en Android Studio**:
   ```powershell
   npx cap open android
   ```
   *Por qué*: lanza Android Studio cargando directamente la carpeta `android/` para sincronizar Gradle y ejecutar la app en un emulador o dispositivo físico.

> **Nota para futuros cambios**: cada vez que modifiques código Angular/Ionic (por ejemplo en `src/`), ejecuta `npx ng build` seguido de `npx cap sync android` para actualizar el contenido web dentro del proyecto Android antes de volver a ejecutarlo desde Android Studio.
