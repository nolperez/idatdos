# Gestión Académica IDAT

Aplicación web **SPA en Angular 22** para gestionar **carreras, ciclos (secciones), cursos, usuarios, matrículas y notas** de una institución educativa, con control de acceso para tres perfiles: **administrador, docente y alumno**.

La SPA consume una **API REST en Spring Boot 4** que autentica con **JWT**, valida los permisos en cada operación y guarda los datos en **MySQL / MariaDB**. El modelo de datos sigue el diagrama «Formularios».

Proyecto de la evaluación final de **Desarrollo de Interfaces 3 — IDAT**.

  **Integrantes**

  1. ______________________________
  2. ______________________________
  3. ______________________________
  4. ______________________________

  **Repositorio:** _(pendiente)_

  ---

## Contenido

1. [Funcionalidades](#1-funcionalidades)
2. [Tecnologías](#2-tecnologías)
3. [Requisitos](#3-requisitos)
4. [Instalación y ejecución](#4-instalación-y-ejecución)
5. [Cuentas de demostración](#5-cuentas-de-demostración)
6. [Recorrido para la demostración](#6-recorrido-para-la-demostración)
7. [Solución de problemas](#7-solución-de-problemas)
8. [Modelo de datos y reglas del negocio](#8-modelo-de-datos-y-reglas-del-negocio)
9. [Permisos por rol](#9-permisos-por-rol)
10. [Estructura del proyecto](#10-estructura-del-proyecto)
11. [Rutas de la SPA](#11-rutas-de-la-spa)
12. [Guards](#12-guards)
13. [Endpoints de la API](#13-endpoints-de-la-api)
14. [Flujo JWT](#14-flujo-jwt)
15. [Pipes, directivas y componentes propios](#15-pipes-directivas-y-componentes-propios)
16. [Diseño y experiencia de usuario](#16-diseño-y-experiencia-de-usuario)
17. [Decisiones técnicas](#17-decisiones-técnicas)

---

## 1. Funcionalidades

| Perfil | Qué puede hacer |
|---|---|
| **Administrador** | Gestiona carreras, secciones (ciclos y refuerzo), cursos y usuarios; asigna docentes; matricula y retira alumnos; consulta y registra notas de cualquier curso; desactiva y reactiva registros. |
| **Docente** | Ve solo los cursos que tiene asignados, con su ciclo y sus alumnos; registra, corrige y elimina las notas Parcial y Final. |
| **Alumno** | Crea su propia cuenta desde el login; ve solo los cursos que lleva, sus notas (enteras, con detalle de decimales y ponderación) y su avance de créditos para el título. |

Además:

- Inicio de sesión con **JWT**, cierre de sesión automático al vencer el token y mensajes claros ante errores.
- **Rutas protegidas** por guards y **carga diferida** de módulos y del panel de cada rol.
- **CRUD completo** de cursos y usuarios (GET, POST, PUT y DELETE) contra la API.
- **Nada se borra:** eliminar desactiva el registro; solo el administrador ve los inactivos y puede reactivarlos.

## 2. Tecnologías

| Parte | Carpeta | Tecnología |
|---|---|---|
| Frontend (SPA) | `front/` | Angular 22 (NgModules + lazy loading), TypeScript estricto, RxJS, Signals, Angular Material 22 |
| Backend (API REST) | `back/` | Spring Boot 4.1, Java 25, Spring Security, Spring Data JPA, Bean Validation, jjwt 0.12 |
| Base de datos | `back/sql/` | MariaDB 10.4 (XAMPP) o MySQL 8, administrada con MySQL Workbench |

## 3. Requisitos

| Programa | Versión | Nota |
|---|---|---|
| Java (JDK) | 25 | No hace falta instalar Maven: el proyecto incluye el wrapper `mvnw` |
| Node.js y npm | 20.19 o superior | Probado con Node 24 |
| XAMPP | con MySQL (MariaDB 10.4) | O un servidor MySQL 8 |
| MySQL Workbench | 8.0 | Opcional, para ejecutar los scripts y ver la base |

## 4. Instalación y ejecución

El orden es siempre: **1) base de datos → 2) API → 3) SPA**.

### 4.1 Base de datos

1. En el panel de XAMPP, pulse **Start** en la fila **MySQL**. Apache y Tomcat no se usan (ver [Solución de problemas](#7-solución-de-problemas)).
2. Ejecute los dos scripts en este orden, desde Workbench (*File → Open SQL Script → Execute*) o desde la consola:

```powershell
cd back/sql
cmd /c "C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 < 01_esquema.sql"
cmd /c "C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 < 02_datos.sql"
```

- `01_esquema.sql` crea la base `gestion_academica` desde cero: tablas, claves foráneas, restricciones y trigger.
- `02_datos.sql` carga los datos de prueba.

Para volver a los datos iniciales, ejecute de nuevo los dos scripts.

### 4.2 API (terminal 1)

```powershell
cd back
.\mvnw.cmd spring-boot:run
```

En Linux o macOS: `./mvnw spring-boot:run`.

La API queda en `http://localhost:8080/api`. Hibernate solo **valida** que las entidades coincidan con las tablas (`ddl-auto=validate`); el esquema lo definen únicamente los scripts SQL.

### 4.3 SPA (terminal 2)

```powershell
cd front
npm install
npm start
```

Abra **http://localhost:4200**.

### 4.4 Configuración de la API

Se configura con variables de entorno; todas tienen un valor por defecto que funciona con XAMPP.

| Variable | Valor por defecto | Uso |
|---|---|---|
| `DB_URL` | `jdbc:mariadb://localhost:3306/gestion_academica` | Conexión a la base |
| `DB_USUARIO` | `root` | Usuario de la base |
| `DB_PASSWORD` | _(vacía, como en XAMPP)_ | Contraseña de la base; no se escribe en el código |
| `JWT_SECRETO` | clave de 32 o más caracteres | Clave HS256 para firmar el JWT |
| `JWT_EXPIRACION` | `1h` | Duración del token (`30s`, `5m`, `1h`...) |
| `CORS_ORIGEN` | `http://localhost:4200` | Origen permitido para la SPA |

Si su usuario `root` tiene contraseña, defínala una vez y vuelva a abrir la terminal:

```powershell
setx DB_PASSWORD "su_clave"
```

Para **demostrar la expiración del token**, inicie la API con un token de 30 segundos:

```powershell
$env:JWT_EXPIRACION="30s"; .\mvnw.cmd spring-boot:run
```

La URL de la API que usa la SPA está centralizada en `front/src/environments/environment.ts`.

### 4.5 Pruebas y compilación

| Comando | Carpeta | Qué hace |
|---|---|---|
| `.\mvnw.cmd test` | `back/` | Pruebas del backend con una base H2 en memoria (no toca los datos reales) |
| `.\mvnw.cmd package` | `back/` | Genera `target/academico-0.0.1-SNAPSHOT.jar` (se ejecuta con `java -jar`) |
| `npm run build` | `front/` | Compila la SPA para producción en `dist/` |

## 5. Cuentas de demostración

En la pantalla de login hay botones que rellenan las tres primeras cuentas.

| Rol | Email | Contraseña | Datos |
|---|---|---|---|
| Administrador | `admin@idat.edu.pe` | `Admin123` | Ana Torres |
| Docente | `profesor@idat.edu.pe` | `Profe123` | Carlos: 7 cursos de los ciclos 3, 4 y 5 |
| Docente | `jsalazar@idat.edu.pe` | `Profe123` | Jorge: cursos de varios ciclos y el de refuerzo |
| Docente | `rparedes@idat.edu.pe` | `Profe123` | Rosa: Diseño Gráfico, ciclo 1 |
| Alumno | `estudiante@idat.edu.pe` | `Estu123` | Lucía (SIS): ciclo 4, repite SIS303 |
| Alumno | `dramos@idat.edu.pe` | `Estu123` | Diego (SIS): ciclo 4 y un curso de refuerzo |
| Alumno | `vrojas@idat.edu.pe` | `Estu123` | Valeria (Diseño Gráfico): ciclo 1 |
| Alumno (inactivo) | `mhuaman@idat.edu.pe` | `Estu123` | No puede iniciar sesión |

Son cuentas ficticias, creadas solo para la demostración.

## 6. Recorrido para la demostración

| # | Qué mostrar | Cómo |
|---|---|---|
| 1 | Ruta protegida sin sesión | Abra `http://localhost:4200/cursos` sin iniciar sesión: AuthGuard lleva al login |
| 2 | Credenciales incorrectas | Ingrese una contraseña errónea: aparece el mensaje de error |
| 3 | Panel del administrador | Entre como admin: indicadores, accesos rápidos y menú completo |
| 4 | CRUD de cursos | **Cursos → Nuevo curso**; el docente se elige con el buscador (nombre, especialidad o email); luego editar y desactivar |
| 5 | CRUD de usuarios | **Usuarios → Nuevo usuario** con perfil de docente o alumno; editar y desactivar |
| 6 | Matrícula | **Secciones y matrícula → SIS-C3 · 2026-II**: Lucía aparece como repitencia, solo con SIS303 |
| 7 | Notas como admin o docente | **SIS401 → Estudiantes y notas**: escriba una nota, vea la vista previa del promedio y guarde |
| 8 | Acceso denegado por rol | Como docente, escriba `/usuarios` en la barra: RoleGuard muestra la vista de acceso denegado |
| 9 | Visibilidad por rol | Docente y alumno ven en **Mis cursos** solo los suyos; abrir otro curso por URL responde 403 |
| 10 | Notas del alumno | Entre como alumno: notas enteras en cada tarjeta y **Ver detalle** con decimales, peso y promedio ponderado |
| 11 | Registro de alumnos | En el login, **Crea tu cuenta**: la cuenta se crea siempre como alumno |
| 12 | Login con sesión activa | Con sesión abierta, vaya a `/login`: LoginGuard lleva al panel del rol |
| 13 | Ruta inexistente | Abra `/no-existe`: vista 404 |
| 14 | Token vencido | Inicie la API con `JWT_EXPIRACION=30s` y espere: la SPA cierra la sesión y vuelve al login |
| 15 | Envío del JWT | En las herramientas del navegador (pestaña Red), cada petición a la API lleva `Authorization: Bearer …` |

## 7. Solución de problemas

| Síntoma | Causa | Solución |
|---|---|---|
| La API no arranca: `Port 8080 was already in use` | Apache o Tomcat de XAMPP ocupan el puerto 8080 | Pulse **Stop** en Apache y Tomcat en XAMPP; solo se necesita MySQL |
| La API no arranca: `Connection refused` o `Unable to determine Dialect` | MySQL está apagado | Pulse **Start** en MySQL en XAMPP |
| La API no arranca: `Unknown database 'gestion_academica'` | No se ejecutaron los scripts | Ejecute `01_esquema.sql` y `02_datos.sql` |
| La API no arranca: `Access denied for user 'root'` | `root` tiene contraseña | Defina `DB_PASSWORD` (sección 4.4) |
| La SPA avisa que la API no responde | La API no está corriendo | Inicie la API (sección 4.2) |
| `npm start` falla por versión de Node | Node menor a 20.19 | Actualice Node.js |

Hibernate muestra un aviso de que MariaDB 10.4 ya no está en su lista de versiones soportadas; la aplicación funciona igual.

## 8. Modelo de datos y reglas del negocio

Definido en `back/sql/01_esquema.sql`: las 9 tablas del diagrama más `carrera`. Lo que no está en el diagrama se marca como **[extensión]**.

| Tabla | Campos principales | Relaciones |
|---|---|---|
| `rol` | id_rol, nombre_rol, descripcion | — |
| `usuario` | id_usuario, dni (8, único), nombre, apellido, email (único), password_hash (BCrypt), estado, fecha_creacion | id_rol → rol |
| `docente` | id_docente, especialidad, grado_academico, telefono | id_usuario → usuario (único: un perfil por usuario) |
| `alumno` | id_alumno, dni_apoderado, telefono, fecha_nacimiento | id_usuario → usuario (único); id_carrera → carrera **[extensión]** |
| `carrera` **[extensión]** | id_carrera, codigo, nombre, descripcion, creditos_requeridos, estado | — |
| `seccion` | id_seccion, nombre_seccion, periodo_academico, capacidad_maxima, estado; numero_ciclo y tipo **[extensión]** | id_carrera → carrera **[extensión]** |
| `curso` | id_curso, nombre, descripcion, estado, fecha_creacion; codigo, creditos, fecha_inicio y fecha_fin **[extensión]** | id_seccion → seccion |
| `matricula` | id_matricula, fecha_matricula, estado; tipo **[extensión]** | id_alumno → alumno; id_seccion → seccion |
| `asignacion_curso` | id_asignacion, estado, fecha_asignacion | id_docente → docente; id_curso → curso |
| `nota_curso` | id_nota, nombre_evaluacion, calificacion DECIMAL(5,2), ponderacion DECIMAL(5,2), fecha_registro; estado **[extensión]** | id_curso → curso; id_alumno → alumno |

### Reglas y dónde se validan

| Regla | Base de datos | API |
|---|---|---|
| Cada carrera tiene 8 ciclos; una **sección regular** es un ciclo (1–8) de una carrera en un periodo | `ck_seccion_ciclo`, `ck_seccion_regular` | `SeccionService` |
| Máximo **5 cursos** activos por sección regular | trigger `trg_curso_max_cinco` | `CursoService` |
| Los **cursos de refuerzo** están fuera de los ciclos y no dan créditos | `ck_seccion_regular` | `CursoService` (créditos = 0) |
| **Un docente activo por curso**; al reasignar queda el historial | índice único `uq_asignacion_activa` | `CursoService` |
| **2 notas por alumno y curso** (Parcial y Final), escala 0–20 | `uq_nota_alumno_curso_evaluacion`, `ck_nota_evaluacion`, `ck_nota_calificacion` | `NotaService` |
| **Promedio = Σ(nota × ponderación) / Σ ponderación** (50 % y 50 %), redondeado a 1 decimal; aprueba con 10.5 | — | `ReglasAcademicas.calcular` |
| Matrícula **regular**: una por periodo y en la carrera del alumno; puede avanzar con cursos jalados | `uq_matricula_alumno_seccion` | `MatriculaService` |
| **Repitencia**: en una sección de un ciclo anterior, solo si jaló algún curso de ese ciclo; ahí lleva únicamente esos cursos (por `codigo`) | — | `MatriculaService`, `ReglasAcademicas` |
| **Título**: aprobar los créditos requeridos de la carrera sin cursos jalados pendientes | — | `AlumnoService.avance` |
| **Nada se elimina**: DELETE desactiva (`estado = 0`); solo el admin ve los inactivos y puede reactivarlos | campos `estado` | todos los servicios |
| DNI de 8 dígitos; perfil de docente o alumno único por usuario | `ck_usuario_dni`, `uq_docente_usuario`, `uq_alumno_usuario` | `UsuarioService` |

## 9. Permisos por rol

| Acción | Admin | Docente | Alumno |
|---|:-:|:-:|:-:|
| Carreras, secciones, cursos y usuarios: crear / consultar / editar / desactivar / reactivar | ✅ | ❌ | ❌ |
| Matricular y retirar alumnos (desde la sección) | ✅ | ❌ | ❌ |
| Ver cursos | ✅ todos (incluye inactivos) | Solo sus cursos asignados | Solo los cursos que lleva |
| Crear su propia cuenta (`/registro`) | — | ❌ (la crea el admin) | ✅ |
| Ver sus cursos asignados (con su ciclo) y sus alumnos | — | ✅ | — |
| Notas: consultar | ✅ (todas) | ✅ (sus cursos) | ✅ (las propias) |
| Notas: registrar / editar / eliminar | ✅ (todos los cursos) | ✅ (sus cursos) | ❌ |
| Ver su avance de créditos | — | — | ✅ |

Los permisos se aplican en **dos niveles**:

- **SPA:** `RoleGuard` en las rutas y `*appTieneRol` en los botones.
- **API:** `@PreAuthorize` en los controladores, más la verificación en los servicios de que el docente esté asignado al curso. Aunque alguien se salte la interfaz, la API responde 403.

## 10. Estructura del proyecto

```
idat2.0/
├── back/                    API REST (Spring Boot)
│   ├── sql/                 01_esquema.sql (tablas, FK, CHECK, trigger) · 02_datos.sql (datos de prueba)
│   └── src/main/java/pe/edu/idat/academico/
│       ├── config/          SecurityConfig
│       ├── security/        JwtService, JwtAuthFilter, RespuestasSeguridad, UsuarioAutenticado
│       ├── model/           Rol, Usuario, Docente, Alumno, Carrera, Seccion, Curso, Matricula, AsignacionCurso, NotaCurso
│       ├── repository/      Repositorios Spring Data JPA
│       ├── dto/             Records de petición y respuesta (con validaciones)
│       ├── service/         Usuario, Carrera, Seccion, Curso, Matricula, Nota, Alumno, Auth y ReglasAcademicas
│       ├── controller/      Endpoints REST con @PreAuthorize
│       └── exception/       ApiException y ManejadorErrores
│
└── front/                   SPA (Angular)
    └── src/app/
        ├── core/            Modelos, servicios, guards, interceptores y utilidades
        ├── shared/          SharedModule: Material, pipes, directivas, componentes reutilizables
        ├── auth/            AuthModule (lazy): login · RegistroModule (lazy): registro de alumnos
        ├── layout/          Layout privado (menú lateral y barra superior)
        ├── dashboard/       Panel por rol (loadComponent)
        ├── carreras/        CarrerasModule (lazy)
        ├── secciones/       SeccionesModule (lazy): lista, formulario, detalle con matrícula
        ├── cursos/          CursosModule (lazy): lista, detalle, formulario, notas
        ├── usuarios/        UsuariosModule (lazy): lista, detalle, formulario con perfil
        └── errores/         404 y acceso denegado
```

## 11. Rutas de la SPA

| Ruta | Carga | Guards | Roles |
|---|---|---|---|
| `/login` | `AuthModule` (lazy) | LoginGuard | pública |
| `/registro` | `RegistroModule` (lazy) | LoginGuard | pública (solo crea alumnos) |
| `/` | Layout privado | AuthGuard (`canActivate` + `canActivateChild`) | todos → `/dashboard` |
| `/dashboard` | — | — | redirige según el rol |
| `/dashboard/admin` · `/profesor` · `/estudiante` | `loadComponent` (lazy) | RoleGuard | el rol correspondiente |
| `/cursos` · `/cursos/:id` | `CursosModule` (lazy) | — | todos |
| `/cursos/nuevo` · `/cursos/:id/editar` | ″ | RoleGuard + CambiosPendientesGuard | admin |
| `/cursos/:id/notas` | ″ | RoleGuard + CambiosPendientesGuard | admin, docente |
| `/secciones` · `/secciones/:id` · `/secciones/nueva` · `/secciones/:id/editar` | `SeccionesModule` (lazy) | RoleGuard | admin |
| `/carreras` · `/carreras/nueva` · `/carreras/:id/editar` | `CarrerasModule` (lazy) | RoleGuard | admin |
| `/usuarios` · `/usuarios/:id` · `/usuarios/nuevo` · `/usuarios/:id/editar` | `UsuariosModule` (lazy) | RoleGuard | admin |
| `/acceso-denegado` | Layout privado | AuthGuard | todos |
| `**` | Vista 404 | — | — |

## 12. Guards

| Guard | Archivo | Condición |
|---|---|---|
| **AuthGuard** | `core/guards/auth.guard.ts` | Exige un token bien formado y no vencido. Si no lo hay, limpia la sesión y redirige al login (con `motivo=expirado` si había token). |
| **RoleGuard** | `core/guards/role.guard.ts` | Compara el rol del token con `data.roles` de la ruta. Si no coincide, redirige a `/acceso-denegado`. Funciona también al escribir la URL a mano. |
| **LoginGuard** | `core/guards/login.guard.ts` | Con sesión vigente, redirige del login (o del registro) al panel del rol. |
| **CambiosPendientesGuard** (`CanDeactivate`) | `core/guards/cambios-pendientes.guard.ts` | Con cambios sin guardar en un formulario o en las notas, pide confirmación antes de salir. |

## 13. Endpoints de la API

Base: `http://localhost:8080/api`. Todo exige `Authorization: Bearer <token>`, salvo los endpoints públicos. En toda la API, DELETE desactiva el registro.

| Entidad | Método | Ruta | Propósito | Rol |
|---|---|---|---|---|
| Auth | POST | `/auth/login` | Credenciales → `{ token, expiraEn, usuario }` | Pública |
| Auth | POST | `/auth/registro` | Registro de alumnos (el rol lo fija la API) → JWT | Pública |
| Auth | GET | `/auth/carreras` | Carreras activas para el registro | Pública |
| Auth | GET | `/auth/me` | Usuario del token | Cualquiera |
| Usuarios | GET · POST | `/usuarios[?rol=]` | Listar / crear (con perfil de docente o alumno) | admin |
| Usuarios | GET · PUT · DELETE | `/usuarios/{id}` | Detalle / actualizar / desactivar | admin |
| Usuarios | PATCH | `/usuarios/{id}/reactivar` | Reactivar | admin |
| Catálogos | GET | `/docentes` · `/alumnos` | Docentes (con especialidad y email) y alumnos activos para los formularios | admin |
| Carreras | GET | `/carreras` · `/carreras/{id}` | Consultar (el admin ve también las inactivas) | Cualquiera |
| Carreras | POST · PUT · DELETE · PATCH | `/carreras[/{id}][/reactivar]` | Gestionar | admin |
| Secciones | GET · POST · PUT · DELETE · PATCH | `/secciones[/{id}][/reactivar]` | Gestionar ciclos y grupos de refuerzo | admin |
| Matrículas | GET · POST | `/secciones/{id}/matriculas` | Listar / matricular `{ alumnoId }` (el tipo lo decide la API) | admin |
| Matrículas | DELETE | `/secciones/matriculas/{id}` | Retirar (desactivar) | admin |
| Cursos | GET | `/cursos[?seccionId=]` · `/cursos/{id}` | Admin: todos. Docente: sus asignados. Alumno: los que lleva (otro curso → 403) | Cualquiera |
| Cursos | POST · PUT · DELETE · PATCH | `/cursos[/{id}][/reactivar]` | Gestionar y asignar docente (`asignacion_curso`) | admin |
| Notas | GET | `/cursos/{id}/notas` | Alumnos del curso con Parcial, Final, promedio y condición | admin, docente asignado |
| Notas | POST | `/cursos/{id}/notas` | Registrar `{ alumnoId, evaluacion, calificacion }` | admin, docente asignado |
| Notas | PUT · DELETE | `/notas/{id}` | Editar / eliminar (desactivar) una nota | admin, docente asignado |
| Docente | GET | `/docente/cursos` | Sus cursos asignados con alumnos y avance de calificación | docente |
| Alumno | GET | `/alumno/cursos` · `/alumno/avance` | Sus cursos con notas y ponderaciones / créditos aprobados y requeridos | alumno |

**Códigos de respuesta**

| Código | Significado |
|---|---|
| `200` / `201` / `204` | Éxito |
| `400` | Datos inválidos o regla de negocio |
| `401` | Token ausente, inválido o vencido |
| `403` | Rol sin permiso, o el docente no está asignado al curso |
| `404` | No existe |
| `409` | Duplicado o sin vacantes |

Los errores llegan como `{ "mensaje": "..." }`. La API nunca devuelve el hash de la contraseña.

## 14. Flujo JWT

1. **Login:** el formulario envía `POST /api/auth/login`. La API compara la contraseña con el hash **BCrypt** de `usuario.password_hash` y `JwtService` firma un JWT HS256 con `sub` (email), `id`, `rol`, `nombre` y `exp`.
2. **Sesión:** `AuthService` (Angular) guarda el token en **sessionStorage** y programa el cierre de sesión para cuando venza.
3. **Envío del token:** `JwtInterceptor` agrega `Authorization: Bearer <token>` **solo** a las peticiones dirigidas a `environment.apiUrl`.
4. **Validación en la API:**
   - `JwtAuthFilter` verifica la firma y la vigencia del token y registra el rol.
   - `@PreAuthorize` decide qué rol puede usar cada endpoint.
   - Si falta el token, es inválido o venció, la API responde `401`.
5. **Errores en la SPA:**
   - `401`: `ErrorInterceptor` cierra la sesión y lleva al login.
   - `403`: muestra el aviso de acceso denegado.
   - `0` o `5xx`: avisa que la API no responde.
6. **Cierre de sesión:** el botón de salir borra el token de sessionStorage y vuelve al login.

## 15. Pipes, directivas y componentes propios

| Elemento | Archivo | Problema que resuelve |
|---|---|---|
| Pipe `estadoCurso` | `shared/pipes/estado-curso.pipe.ts` | Convierte el estado de programación (`proximo`, `activo`, `finalizado`) en texto, icono o clase CSS |
| Pipe `condicion` | `shared/pipes/condicion.pipe.ts` | Muestra la condición académica (aprobado, desaprobado, pendiente) |
| Pipe `notaEntera` | `shared/pipes/nota-entera.pipe.ts` | Muestra una nota vigesimal como entero, redondeando 0.5 hacia arriba (10.5 → 11), como en un acta |
| Directiva `[appProximoInicio]` | `shared/directives/proximo-inicio.directive.ts` | Resalta los cursos que empiezan en los próximos 7 días |
| Directiva `*appTieneRol` | `shared/directives/tiene-rol.directive.ts` | Muestra elementos solo para ciertos roles |
| `app-avatar`, `app-estado-vacio`, `app-tarjeta-estadistica`, `app-confirm-dialog` | `shared/components/` | Iniciales con color, listas vacías con mensaje, indicadores del panel y confirmaciones |

## 16. Diseño y experiencia de usuario

- **Apariencia:** tema propio de Material 3 (azul institucional con acento naranja), tipografías Inter y Poppins.
- **Navegación:** menú lateral según el rol, barra superior con el título de la página y fechas en español.
- **Paneles por rol:**
  - Admin: indicadores y accesos rápidos.
  - Docente: avance de calificación de cada curso.
  - Alumno: créditos para el título, cursos jalados por recuperar, repitencias y notas por periodo.
- **Listas:** filtros con contadores, búsqueda instantánea, filas clicables y barras de cupos. Los registros inactivos se ven atenuados y solo el admin los ve.
- **Formularios:** validación en vivo, botones deshabilitados mientras se guarda (sin envíos dobles) y buscador de docentes que encuentra por nombre, especialidad o email sin importar tildes.
- **Notas:**
  - Admin y docente ven el promedio en vista previa mientras escriben, con "Guardar todo", "Descartar" y aviso al salir con cambios sin guardar.
  - El alumno ve sus notas enteras; con **Ver detalle** aparecen la nota con decimales, su peso, su aporte y el promedio ponderado.
- **Diseño adaptable:** el menú pasa a desplegable debajo de 960 px.

## 17. Decisiones técnicas

- **Front con NgModules:** módulos funcionales con `RouterModule.forChild` y carga diferida. Los paneles del dashboard son componentes standalone cargados con `loadComponent`.
- **Zoneless + Signals:** Angular 22 funciona sin zone.js. El estado que llega de la API se guarda en `signal()`. Las recargas de notas usan `switchMap`, para que una respuesta vieja nunca reemplace a una nueva.
- **`BaseCrudService<TDto, TModelo, TPayload>`:** clase genérica con GET, POST, PUT, DELETE y reactivar, que heredan los servicios de cada entidad.
- **Back en capas:** controlador → servicio → repositorio. Los DTO son `record` con Bean Validation y los errores se centralizan en `@RestControllerAdvice`.
- **Reglas en dos niveles:** la base de datos impide datos inválidos aunque se escriban directamente en Workbench, y la API devuelve mensajes claros.
- **sessionStorage** para el token: la sesión termina al cerrar la pestaña.
- **Credenciales fuera del código:** la contraseña de la base y la clave del JWT se leen de variables de entorno.
