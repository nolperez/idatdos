# Gestión Académica IDAT

Aplicación SPA en **Angular 22** para gestionar **carreras, ciclos (secciones), cursos, usuarios, matrículas y notas** de una institución educativa. Tiene control de acceso para tres perfiles: administrador, docente y alumno.

Consume una **API REST en Spring Boot 4** que autentica con **JWT**, valida los permisos en cada operación y guarda los datos en **MySQL/MariaDB**. El modelo de datos sigue el diagrama «Formularios».

Proyecto de la evaluación final de **Desarrollo de Interfaces 3 — IDAT**.

**Integrantes**

1. ______________________________
2. ______________________________
3. ______________________________
4. ______________________________

**Repositorio:** _(pendiente)_

---

## 1. Tecnologías

| Parte | Carpeta | Tecnología |
|---|---|---|
| Frontend (SPA) | `front/` | Angular 22 (NgModules + lazy loading), TypeScript estricto, RxJS, Signals, Angular Material 22 |
| Backend (API REST) | `back/` | Spring Boot 4.1, Java 25, Spring Security, Spring Data JPA, Bean Validation, jjwt 0.12 |
| Base de datos | `back/sql/` | MariaDB 10.4 (XAMPP) o MySQL 8, administrada con MySQL Workbench |

## 2. Requisitos

- **Java 25** (JDK). No hace falta instalar Maven: el proyecto incluye el wrapper `mvnw`.
- **Node.js 20.19 o superior** (probado con Node 24) y npm.
- **XAMPP** con MySQL encendido (MariaDB 10.4) o MySQL 8, y **MySQL Workbench** (opcional, para ver la base).

## 3. Instalación y ejecución

### 3.1 Base de datos

1. Encienda MySQL en el panel de XAMPP ("Start" en la fila MySQL).
2. Ejecute los scripts en este orden, desde Workbench (*File → Open SQL Script → Execute*) o desde la consola:

```bash
cd back/sql
mysql -u root < 01_esquema.sql   # crea la base gestion_academica (la vuelve a crear desde cero)
mysql -u root < 02_datos.sql     # datos de prueba
```

Para volver a los datos de prueba, ejecute de nuevo los dos scripts.

### 3.2 API (terminal 1)

```bash
cd back
./mvnw spring-boot:run        # Windows CMD / PowerShell: mvnw.cmd spring-boot:run
```

La API queda en `http://localhost:8080/api`. Hibernate solo **valida** que las entidades coincidan con las tablas (`ddl-auto=validate`); el esquema lo definen únicamente los scripts SQL.

### 3.3 SPA (terminal 2)

```bash
cd front
npm install
npm start
```

Abra **http://localhost:4200**.

### Configuración (variables de entorno de la API)

| Variable | Valor por defecto | Uso |
|---|---|---|
| `DB_URL` | `jdbc:mariadb://localhost:3306/gestion_academica` | Conexión a la base |
| `DB_USUARIO` | `root` | Usuario de la base |
| `DB_PASSWORD` | _(vacía, como en XAMPP)_ | Contraseña de la base; no se escribe en el código |
| `JWT_SECRETO` | clave de 32+ caracteres | Clave HS256 para firmar el JWT |
| `JWT_EXPIRACION` | `1h` | Duración del token (`30s`, `5m`, `1h`...) |
| `CORS_ORIGEN` | `http://localhost:4200` | Origen permitido |

Si su usuario `root` tiene contraseña: `setx DB_PASSWORD "su_clave"` (luego reabra la terminal).

Para **demostrar la expiración del token**:

```powershell
$env:JWT_EXPIRACION="30s"; .\mvnw.cmd spring-boot:run
```

> Hibernate muestra un aviso de que MariaDB 10.4 ya no está en su lista de versiones soportadas; la aplicación funciona igual.

Las pruebas del backend (`./mvnw test`) usan una base H2 en memoria, para no tocar los datos reales.

## 4. Cuentas de demostración

| Rol | Email | Contraseña | Datos |
|---|---|---|---|
| Administrador | `admin@idat.edu.pe` | `Admin123` | |
| Docente | `profesor@idat.edu.pe` | `Profe123` | Carlos: 7 cursos de los ciclos 3, 4 y 5 |
| Docente | `jsalazar@idat.edu.pe` | `Profe123` | Jorge: cursos de varios ciclos y el de refuerzo |
| Docente | `rparedes@idat.edu.pe` | `Profe123` | Rosa: Diseño Gráfico, ciclo 1 |
| Alumno | `estudiante@idat.edu.pe` | `Estu123` | Lucía (SIS): ciclo 4, repite SIS303 |
| Alumno | `dramos@idat.edu.pe` | `Estu123` | Diego (SIS): ciclo 4 y un curso de refuerzo |
| Alumno | `vrojas@idat.edu.pe` | `Estu123` | Valeria (Diseño Gráfico): ciclo 1 |
| Alumno (inactivo) | `mhuaman@idat.edu.pe` | `Estu123` | No puede iniciar sesión |

## 5. Modelo de datos

Definido en `back/sql/01_esquema.sql`. Las 9 tablas del diagrama más `carrera`; lo que no está en el diagrama se marca como **[extensión]**.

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

### Reglas del negocio y dónde se validan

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
| DNI de 8 dígitos; perfil de docente/alumno único por usuario | `ck_usuario_dni`, `uq_docente_usuario`, `uq_alumno_usuario` | `UsuarioService` |

## 6. Permisos por rol

| Acción | Admin | Docente | Alumno |
|---|:-:|:-:|:-:|
| Carreras, secciones, cursos y usuarios: crear / consultar / editar / desactivar / reactivar | ✅ | ❌ | ❌ |
| Matricular y retirar alumnos (desde la sección) | ✅ | ❌ | ❌ |
| Ver cursos | ✅ todos (incluye inactivos) | Solo sus cursos asignados | Solo los cursos que lleva |
| Crear su propia cuenta (`/registro`) | — | ❌ (la crea el admin) | ✅ |
| Ver sus cursos asignados (con su ciclo) y sus alumnos | — | ✅ | — |
| Notas: consultar | ✅ (todas) | ✅ (sus cursos) | ✅ (las propias) |
| Notas: registrar / editar / eliminar | ❌ | ✅ (sus cursos) | ❌ |
| Ver su avance de créditos | — | — | ✅ |

Los permisos se aplican en **dos niveles**:

- **SPA:** `RoleGuard` en las rutas y `*appTieneRol` en los botones.
- **API:** `@PreAuthorize` en los controladores, más la verificación en los servicios de que el docente esté asignado al curso.

## 7. Estructura

```
back/
├── sql/             01_esquema.sql (tablas, FK, CHECK, trigger) · 02_datos.sql (datos de prueba)
└── src/main/java/pe/edu/idat/academico/
    ├── config/      SecurityConfig
    ├── security/    JwtService, JwtAuthFilter, RespuestasSeguridad, UsuarioAutenticado
    ├── model/       Rol, Usuario, Docente, Alumno, Carrera, Seccion, Curso, Matricula, AsignacionCurso, NotaCurso
    ├── repository/  Repositorios Spring Data JPA
    ├── dto/         Records de petición y respuesta (con validaciones)
    ├── service/     Usuario, Carrera, Seccion, Curso, Matricula, Nota, Alumno, Auth y ReglasAcademicas
    ├── controller/  Endpoints REST con @PreAuthorize
    └── exception/   ApiException y ManejadorErrores

front/src/app/
├── core/            Modelos, servicios, guards, interceptores
├── shared/          SharedModule: Material, pipes, directivas, componentes reutilizables
├── auth/            AuthModule (lazy): login
├── layout/          Layout privado
├── dashboard/       Panel por rol (loadComponent)
├── carreras/        CarrerasModule (lazy)
├── secciones/       SeccionesModule (lazy): lista, formulario, detalle con matrícula
├── cursos/          CursosModule (lazy): lista, detalle, formulario, notas
├── usuarios/        UsuariosModule (lazy): lista, detalle, formulario con perfil
└── errores/         404 y acceso denegado
```

## 8. Rutas de la SPA

| Ruta | Carga | Guards | Roles |
|---|---|---|---|
| `/login` | `AuthModule` (lazy) | LoginGuard | pública |
| `/registro` | `RegistroModule` (lazy) | LoginGuard | pública (solo crea alumnos) |
| `/` | Layout privado | AuthGuard (`canActivate` + `canActivateChild`) | todos → `/dashboard` |
| `/dashboard/admin` · `/profesor` · `/estudiante` | `loadComponent` (lazy) | RoleGuard | el rol correspondiente |
| `/cursos` · `/cursos/:id` | `CursosModule` (lazy) | — | todos |
| `/cursos/nuevo` · `/cursos/:id/editar` | ″ | RoleGuard + CambiosPendientesGuard | admin |
| `/cursos/:id/notas` | ″ | RoleGuard + CambiosPendientesGuard | admin, docente |
| `/secciones` · `/secciones/:id` · `/secciones/nueva` · `/secciones/:id/editar` | `SeccionesModule` (lazy) | RoleGuard | admin |
| `/carreras` · `/carreras/nueva` · `/carreras/:id/editar` | `CarrerasModule` (lazy) | RoleGuard | admin |
| `/usuarios/**` | `UsuariosModule` (lazy) | RoleGuard | admin |
| `/acceso-denegado` | Layout privado | AuthGuard | todos |
| `**` | Vista 404 | — | — |

## 9. Guards

| Guard | Archivo | Condición |
|---|---|---|
| **AuthGuard** | `core/guards/auth.guard.ts` | Exige un token bien formado y no vencido. Si no lo hay, limpia la sesión y redirige al login (con `motivo=expirado` si había token). |
| **RoleGuard** | `core/guards/role.guard.ts` | Compara el rol del token con `data.roles` de la ruta. Si no coincide, redirige a `/acceso-denegado`. Funciona también al escribir la URL a mano. |
| **LoginGuard** | `core/guards/login.guard.ts` | Con sesión vigente, redirige del login al panel del rol. |
| **CambiosPendientesGuard** (`CanDeactivate`) | `core/guards/cambios-pendientes.guard.ts` | Con cambios sin guardar en un formulario o en las notas, pide confirmación antes de salir. |

## 10. Endpoints de la API

Base: `http://localhost:8080/api`. Todo exige `Authorization: Bearer <token>`, salvo el login. En toda la API, DELETE desactiva el registro.

| Entidad | Método | Ruta | Propósito | Rol |
|---|---|---|---|---|
| Auth | POST | `/auth/login` | Credenciales → `{ token, expiraEn, usuario }` | Pública |
| Auth | POST | `/auth/registro` | Registro de alumnos (el rol lo fija la API) → JWT | Pública |
| Auth | GET | `/auth/carreras` | Carreras activas para el registro | Pública |
| Auth | GET | `/auth/me` | Usuario del token | Cualquiera |
| Usuarios | GET · POST | `/usuarios[?rol=]` | Listar / crear (con perfil de docente o alumno) | admin |
| Usuarios | GET · PUT · DELETE | `/usuarios/{id}` | Detalle / actualizar / desactivar | admin |
| Usuarios | PATCH | `/usuarios/{id}/reactivar` | Reactivar | admin |
| Catálogos | GET | `/docentes` · `/alumnos` | Docentes y alumnos activos para los formularios | admin |
| Carreras | GET | `/carreras` · `/carreras/{id}` | Consultar (el admin ve también las inactivas) | Cualquiera |
| Carreras | POST · PUT · DELETE · PATCH | `/carreras[/{id}][/reactivar]` | Gestionar | admin |
| Secciones | GET · POST · PUT · DELETE · PATCH | `/secciones[/{id}][/reactivar]` | Gestionar ciclos y grupos de refuerzo | admin |
| Matrículas | GET · POST | `/secciones/{id}/matriculas` | Listar / matricular `{ alumnoId }` (el tipo lo decide la API) | admin |
| Matrículas | DELETE | `/secciones/matriculas/{id}` | Retirar (desactivar) | admin |
| Cursos | GET | `/cursos[?seccionId=]` · `/cursos/{id}` | Admin: todos. Docente: sus asignados. Alumno: los que lleva (otro curso → 403) | Cualquiera |
| Cursos | POST · PUT · DELETE · PATCH | `/cursos[/{id}][/reactivar]` | Gestionar y asignar docente (`asignacion_curso`) | admin |
| Notas | GET | `/cursos/{id}/notas` | Alumnos del curso con Parcial, Final, promedio y condición | admin, docente asignado |
| Notas | POST | `/cursos/{id}/notas` | Registrar `{ alumnoId, evaluacion, calificacion }` | docente asignado |
| Notas | PUT · DELETE | `/notas/{id}` | Editar / eliminar (desactivar) una nota | docente asignado |
| Docente | GET | `/docente/cursos` | Sus cursos asignados con alumnos y avance de calificación | docente |
| Alumno | GET | `/alumno/cursos` · `/alumno/avance` | Sus cursos con notas / créditos aprobados y requeridos | alumno |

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

## 11. Flujo JWT

1. **Login:** el formulario envía `POST /api/auth/login`. La API compara la contraseña con el hash **BCrypt** de `usuario.password_hash` y `JwtService` firma un JWT HS256 con `sub` (email), `id`, `rol`, `nombre` y `exp`.
2. **Sesión:** `AuthService` (Angular) guarda el token en **sessionStorage** y programa el cierre de sesión para cuando venza.
3. **Envío del token:** `JwtInterceptor` agrega `Authorization: Bearer <token>` **solo** a las peticiones dirigidas a `environment.apiUrl`.
4. **Validación:**
   - `JwtAuthFilter` verifica la firma y la vigencia del token y registra el rol.
   - `@PreAuthorize` decide qué rol puede usar cada endpoint.
   - Si falta el token, es inválido o venció, la API responde `401`.
5. **Errores en la SPA:**
   - `401`: `ErrorInterceptor` cierra la sesión y lleva al login.
   - `403`: muestra el aviso de acceso denegado.
   - `0` o `5xx`: avisa que la API no responde.

## 12. Pipes, directivas y componentes propios

| Elemento | Archivo | Problema que resuelve |
|---|---|---|
| Pipe `estadoCurso` | `shared/pipes/estado-curso.pipe.ts` | Convierte el estado de programación (`proximo`, `activo`, `finalizado`) en texto, icono o clase CSS |
| Pipe `condicion` | `shared/pipes/condicion.pipe.ts` | Muestra la condición académica (aprobado, desaprobado, pendiente) |
| Directiva `[appProximoInicio]` | `shared/directives/proximo-inicio.directive.ts` | Resalta los cursos que empiezan en los próximos 7 días |
| Directiva `*appTieneRol` | `shared/directives/tiene-rol.directive.ts` | Muestra elementos solo para ciertos roles |
| `app-avatar`, `app-estado-vacio`, `app-tarjeta-estadistica` | `shared/components/` | Iniciales con color, listas vacías con mensaje, indicadores del panel |

## 13. Diseño y experiencia de usuario

- **Apariencia:** tema propio de Material 3 (azul institucional), tipografías Inter y Poppins, y componentes ajustados con la API oficial `*-overrides`.
- **Navegación:** menú lateral, barra superior con el título de la página y fechas en español.
- **Paneles por rol:**
  - Admin: indicadores y accesos rápidos.
  - Docente: avance de calificación de cada curso.
  - Alumno: créditos para el título, cursos jalados por recuperar y repitencias.
- **Listas:** filtros con contadores, búsqueda instantánea, filas clicables y barras de cupos. Los registros inactivos se ven atenuados y solo el admin los ve.
- **Notas:** el promedio se muestra en vista previa mientras se escribe; hay botones "Guardar todo" y "Descartar", y un aviso al salir con cambios sin guardar.
- **Diseño adaptable:** el menú pasa a desplegable debajo de 960 px.

## 14. Decisiones técnicas

- **Front con NgModules** (módulos funcionales con `forChild`). Los paneles del dashboard son componentes standalone cargados con `loadComponent`.
- **Zoneless + Signals:** Angular 22 funciona sin zone.js. El estado que llega de la API se guarda en `signal()`. Las recargas de notas usan `switchMap`, para que una respuesta vieja nunca reemplace a una nueva.
- **`BaseCrudService<TDto, TModelo, TPayload>`:** clase genérica con GET, POST, PUT, DELETE y reactivar.
- **Back en capas:** controlador → servicio → repositorio. Los DTO son `record` con Bean Validation y los errores se centralizan en `@RestControllerAdvice`.
- **Las reglas están en dos niveles:** la base de datos impide datos inválidos aunque se escriban directamente en Workbench, y la API devuelve mensajes claros.
- **sessionStorage** para el token: la sesión termina al cerrar la pestaña.
#   i d a t d o s  
 