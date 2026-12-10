# 📊 Presentación Oficial: Gestor de Incidencias RPT

> [!NOTE]
> Este documento contiene el diseño diapositiva por diapositiva para tu presentación en Google Slides, junto con las guías de diseño visual, los guiones para tu defensa oral y los diagramas de flujo.

---

## 🎨 Diapositiva 1: Portada
- **Título Principal:** Gestor de Incidencias RPT
- **Subtítulo:** Arquitectura MVC, Persistencia SQLite y Gestión de Permisos en Android Nativo
- **Autor / Ponente:** Roberto
- **Asignatura:** Programación Multimedia y Dispositivos Móviles (2º DAM)
- **Diseño Recomendado:** Fondo limpio en azul corporativo (`#315485`) con letras blancas y el logotipo de RPT centrado.

---

## 🏗️ Diapositiva 2: Arquitectura del Proyecto (Patrón MVC)
- **Título:** Arquitectura y Estructura de Clases (MVC)
- **Contenido:**
  - **Modelo (Model):**
    - `BaseDatosHelper.java`: Capa de acceso a datos SQLite con clave primaria nativa `_id`.
    - `Incidencia.java`: Clase de dominio POJO para empaquetar los datos de los tickets.
  - **Vista (View):**
    - Diseños XML responsivos (`activity_main.xml`, `activity_dashboard.xml`, `activity_crear_incidencia.xml`).
    - Paleta de colores corporativa (`colors.xml` y `themes.xml` en Material 3).
  - **Controlador (Controller):**
    - `MainActivity.java`, `DashboardActivity.java` y `CrearIncidenciaActivity.java`.
- **Guion de Defensa Oral:**
  > *"Hemos seguido una arquitectura MVC estricta. El Modelo gestiona los datos en SQLite aislándolos de la interfaz, las Vistas definen el diseño visual en XML, y los Controladores Java coordinan la lógica y los eventos."*

---

## 🔀 Diapositiva 3: Flujo de Navegación y Autenticación
- **Título:** Autenticación y Control de Roles
- **Contenido:**
  - **Seguridad en el Login:** Consultas parametrizadas (`?`) para evitar inyecciones SQL.
  - **Paso de Parámetros:** Uso de `Intent` con `EXTRA_ROL` para transmitir la identidad del usuario (`ADMIN` vs `EMPLEADO`).
  - **Vistas Adaptativas:** El `DashboardActivity` adapta sus títulos y permisos en tiempo de ejecución según el rol recibido.
- **Guion de Defensa Oral:**
  > *"Al hacer login, la base de datos valida las credenciales y devuelve el rol. Usamos un Intent con la clave EXTRA_ROL para pasar esa información al Dashboard, donde la app decide qué opciones mostrar según el perfil."*

---

## 🔄 Diapositiva 4: Ciclo Completo del CRUD de Incidencias
- **Título:** Persistencia de Datos (CRUD Completo en SQLite)
- **Contenido:**
  - **C (Create / Crear):** Formulario en `CrearIncidenciaActivity` con validaciones e inserción en SQLite (`insertarIncidencia`).
  - **R (Read / Consultar):** Listado reactivo mediante `SimpleCursorAdapter` y `Cursor` (`obtenerTodasIncidencias`).
  - **U (Update / Modificar):** Diálogo emergente `AlertDialog` para cambiar el estado (*Pendiente*, *En proceso*, *Resuelta*) con recarga automática en `onResume()`.
  - **D (Delete / Eliminar):** Borrado físico en SQLite (`eliminarIncidencia`), restringido exclusivamente para el rol de `ADMIN`.
- **Guion de Defensa Oral:**
  > *"Cumplimos al 100% el requisito de persistencia implementando las 4 operaciones del CRUD sobre las incidencias en SQLite."*

---

## 📷 Diapositiva 5: Gestión de Permisos en Ejecución
- **Título:** Gestión de Permisos y Ciclo de Vida
- **Contenido:**
  - **Permisos en Ejecución:** Solicitud dinámica del permiso de cámara (`ActivityCompat.requestPermissions`).
  - **Visibilidad en Android 11+:** Etiqueta `<queries>` y `<uses-permission>` en `AndroidManifest.xml`.
  - **Manejo del Rechazo:** Intercepción en `onRequestPermissionsResult` gestionando la denegación sin romper la app.
  - **Navegación:** Retorno controlado con `finish()` y actualización automática en `onResume()`.
- **Guion de Defensa Oral:**
  > *"Cumplimos con el requisito de permisos en ejecución pidiendo acceso a la cámara y gestionando educadamente el caso en que el usuario rechace el permiso."*

---

## 📊 Diapositiva 6: Diagrama de Flujo del Sistema

```mermaid
flowchart TD
    A["🔑 Login (MainActivity)"] -->|validarLogin()| B{"¿Credenciales Válidas?"}
    B -->|No| C["⚠️ Error: Datos Incorrectos"]
    B -->|Sí| D["🚀 Intent con EXTRA_ROL"]
    D --> E["📋 Panel Principal (DashboardActivity)"]
    E -->|SimpleCursorAdapter| F["📜 ListView (Read)"]
    E -->|Boton Crear| G["✍️ Formulario (CrearIncidenciaActivity)"]
    G -->|Permiso Cámara| H{"¿Acepta Cámara?"}
    H -->|Sí| I["📷 Abre Cámara (Intent)"]
    H -->|No| J["⚠️ Toast: Permiso Denegado"]
    I --> K["💾 Guardar en SQLite (Create)"]
    J --> K
    K -->|finish()| E
    F -->|Clic en Incidencia| L{"¿Rol del Usuario?"}
    L -->|ADMIN| M["Dialog: Modificar o Eliminar"]
    L -->|EMPLEADO| N["Dialog: Modificar Estado"]
    M -->|Eliminar| O["🗑️ Borrar en SQLite (Delete)"]
    M -->|Modificar| P["✏️ Cambiar Estado (Update)"]
    N -->|Modificar| P
```

---

## 🧠 Diapositiva 7: Glosario Técnico de la Exposición
- **Cursor:** Puntero del framework de Android que recorre las filas de SQLite temporalmente para no saturar la RAM.
- **POJO (`Incidencia.java`):** Molde simple de Java para empaquetar y transportar los datos de una fila.
- **Back Stack (Pila de Actividades):** Estructura LIFO de Android para apilar pantallas y destruirlas con `finish()`.
- **AlertDialog:** Diálogo emergente con botones estándar (`setPositiveButton`, `setNegativeButton`, `setNeutralButton`).
