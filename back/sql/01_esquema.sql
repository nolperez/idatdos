-- =====================================================================
-- Gestión Académica IDAT · Esquema de base de datos (MariaDB / MySQL)
-- Basado en el diagrama «Formularios». Las columnas o tablas marcadas
-- como [extensión] no están en el diagrama y se agregaron por las reglas
-- del negocio (varias carreras, ciclos, repitencia, cursos de refuerzo).
-- Ejecutar en MySQL Workbench o con: mysql -u root < 01_esquema.sql
-- ATENCIÓN: vuelve a crear la base gestion_academica desde cero.
-- =====================================================================

DROP DATABASE IF EXISTS gestion_academica;
CREATE DATABASE gestion_academica CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
USE gestion_academica;

-- ---------------------------------------------------------------------
-- rol: perfiles del sistema
-- ---------------------------------------------------------------------
CREATE TABLE rol (
  id_rol      INT          NOT NULL AUTO_INCREMENT,
  nombre_rol  VARCHAR(50)  NOT NULL,
  descripcion TEXT         NULL,
  PRIMARY KEY (id_rol),
  UNIQUE KEY uq_rol_nombre (nombre_rol)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- usuario: cuenta de acceso (la contraseña se guarda como hash BCrypt)
-- ---------------------------------------------------------------------
CREATE TABLE usuario (
  id_usuario     INT          NOT NULL AUTO_INCREMENT,
  dni            VARCHAR(8)   NOT NULL,
  nombre         VARCHAR(100) NOT NULL,
  apellido       VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  estado         TINYINT(1)   NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_rol         INT          NOT NULL,
  PRIMARY KEY (id_usuario),
  UNIQUE KEY uq_usuario_dni (dni),
  UNIQUE KEY uq_usuario_email (email),
  CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES rol (id_rol),
  CONSTRAINT ck_usuario_dni CHECK (dni REGEXP '^[0-9]{8}$')
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- carrera [extensión]: la institución ofrece varias carreras de 8 ciclos
-- ---------------------------------------------------------------------
CREATE TABLE carrera (
  id_carrera          INT          NOT NULL AUTO_INCREMENT,
  codigo              VARCHAR(10)  NOT NULL,
  nombre              VARCHAR(150) NOT NULL,
  descripcion         TEXT         NULL,
  creditos_requeridos INT          NOT NULL,
  estado              TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id_carrera),
  UNIQUE KEY uq_carrera_codigo (codigo),
  CONSTRAINT ck_carrera_creditos CHECK (creditos_requeridos > 0)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- docente: perfil 1 a 1 con el usuario de rol PROFESOR
-- ---------------------------------------------------------------------
CREATE TABLE docente (
  id_docente      INT          NOT NULL AUTO_INCREMENT,
  id_usuario      INT          NOT NULL,
  especialidad    VARCHAR(150) NULL,
  grado_academico VARCHAR(100) NULL,
  telefono        VARCHAR(20)  NULL,
  PRIMARY KEY (id_docente),
  UNIQUE KEY uq_docente_usuario (id_usuario),
  CONSTRAINT fk_docente_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- alumno: perfil 1 a 1 con el usuario de rol ESTUDIANTE
-- ---------------------------------------------------------------------
CREATE TABLE alumno (
  id_alumno        INT         NOT NULL AUTO_INCREMENT,
  id_usuario       INT         NOT NULL,
  id_carrera       INT         NOT NULL,              -- [extensión]
  dni_apoderado    VARCHAR(8)  NULL,
  telefono         VARCHAR(20) NULL,
  fecha_nacimiento DATE        NULL,
  PRIMARY KEY (id_alumno),
  UNIQUE KEY uq_alumno_usuario (id_usuario),
  CONSTRAINT fk_alumno_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  CONSTRAINT fk_alumno_carrera FOREIGN KEY (id_carrera) REFERENCES carrera (id_carrera),
  CONSTRAINT ck_alumno_dni_apoderado CHECK (dni_apoderado IS NULL OR dni_apoderado REGEXP '^[0-9]{8}$')
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- seccion: un ciclo de una carrera en un periodo, o un grupo de refuerzo
-- ---------------------------------------------------------------------
CREATE TABLE seccion (
  id_seccion        INT         NOT NULL AUTO_INCREMENT,
  id_carrera        INT         NULL,                  -- [extensión] NULL en refuerzo
  nombre_seccion    VARCHAR(50) NOT NULL,
  periodo_academico VARCHAR(20) NOT NULL,
  numero_ciclo      TINYINT     NULL,                  -- [extensión] 1 a 8; NULL en refuerzo
  tipo              VARCHAR(10) NOT NULL DEFAULT 'REGULAR', -- [extensión]
  capacidad_maxima  INT         NOT NULL,
  estado            TINYINT(1)  NOT NULL DEFAULT 1,
  PRIMARY KEY (id_seccion),
  UNIQUE KEY uq_seccion_nombre_periodo (nombre_seccion, periodo_academico),
  CONSTRAINT fk_seccion_carrera FOREIGN KEY (id_carrera) REFERENCES carrera (id_carrera),
  CONSTRAINT ck_seccion_tipo CHECK (tipo IN ('REGULAR', 'REFUERZO')),
  CONSTRAINT ck_seccion_ciclo CHECK (numero_ciclo IS NULL OR numero_ciclo BETWEEN 1 AND 8),
  CONSTRAINT ck_seccion_regular CHECK (
    (tipo = 'REGULAR' AND numero_ciclo IS NOT NULL AND id_carrera IS NOT NULL)
    OR (tipo = 'REFUERZO' AND numero_ciclo IS NULL)
  ),
  CONSTRAINT ck_seccion_capacidad CHECK (capacidad_maxima > 0)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- curso: pertenece a una sección (los de refuerzo no dan créditos)
-- ---------------------------------------------------------------------
CREATE TABLE curso (
  id_curso       INT          NOT NULL AUTO_INCREMENT,
  id_seccion     INT          NOT NULL,
  codigo         VARCHAR(10)  NOT NULL,                -- [extensión] identifica el curso entre periodos
  nombre         VARCHAR(150) NOT NULL,
  descripcion    TEXT         NULL,
  creditos       TINYINT      NOT NULL DEFAULT 0,      -- [extensión]
  fecha_inicio   DATE         NOT NULL,                -- [extensión]
  fecha_fin      DATE         NOT NULL,                -- [extensión]
  estado         TINYINT(1)   NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_curso),
  UNIQUE KEY uq_curso_seccion_codigo (id_seccion, codigo),
  CONSTRAINT fk_curso_seccion FOREIGN KEY (id_seccion) REFERENCES seccion (id_seccion),
  CONSTRAINT ck_curso_creditos CHECK (creditos BETWEEN 0 AND 10),
  CONSTRAINT ck_curso_fechas CHECK (fecha_fin >= fecha_inicio)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- matricula: inscribe a un alumno en una sección
-- ---------------------------------------------------------------------
CREATE TABLE matricula (
  id_matricula    INT         NOT NULL AUTO_INCREMENT,
  id_alumno       INT         NOT NULL,
  id_seccion      INT         NOT NULL,
  tipo            VARCHAR(12) NOT NULL DEFAULT 'REGULAR', -- [extensión]
  fecha_matricula DATE        NOT NULL,
  estado          TINYINT(1)  NOT NULL DEFAULT 1,
  PRIMARY KEY (id_matricula),
  UNIQUE KEY uq_matricula_alumno_seccion (id_alumno, id_seccion),
  CONSTRAINT fk_matricula_alumno FOREIGN KEY (id_alumno) REFERENCES alumno (id_alumno),
  CONSTRAINT fk_matricula_seccion FOREIGN KEY (id_seccion) REFERENCES seccion (id_seccion),
  CONSTRAINT ck_matricula_tipo CHECK (tipo IN ('REGULAR', 'REPITENCIA', 'REFUERZO'))
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- asignacion_curso: docente a cargo de un curso (se conserva el historial)
-- ---------------------------------------------------------------------
CREATE TABLE asignacion_curso (
  id_asignacion    INT        NOT NULL AUTO_INCREMENT,
  id_docente       INT        NOT NULL,
  id_curso         INT        NOT NULL,
  estado           TINYINT(1) NOT NULL DEFAULT 1,
  fecha_asignacion TIMESTAMP  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- Columna calculada: solo tiene valor si la asignación está activa.
  -- El índice único garantiza UN docente activo por curso.
  curso_activo     INT AS (IF(estado = 1, id_curso, NULL)) PERSISTENT,
  PRIMARY KEY (id_asignacion),
  UNIQUE KEY uq_asignacion_activa (curso_activo),
  CONSTRAINT fk_asignacion_docente FOREIGN KEY (id_docente) REFERENCES docente (id_docente),
  CONSTRAINT fk_asignacion_curso FOREIGN KEY (id_curso) REFERENCES curso (id_curso)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- nota_curso: máximo 2 notas por alumno y curso (Parcial y Final)
-- ---------------------------------------------------------------------
CREATE TABLE nota_curso (
  id_nota           INT          NOT NULL AUTO_INCREMENT,
  id_curso          INT          NOT NULL,
  id_alumno         INT          NOT NULL,
  nombre_evaluacion VARCHAR(100) NOT NULL,
  calificacion      DECIMAL(5,2) NOT NULL,
  ponderacion       DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  fecha_registro    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado            TINYINT(1)   NOT NULL DEFAULT 1,   -- [extensión] eliminar = desactivar
  PRIMARY KEY (id_nota),
  -- Junto con ck_nota_evaluacion limita a 2 notas por alumno y curso
  UNIQUE KEY uq_nota_alumno_curso_evaluacion (id_curso, id_alumno, nombre_evaluacion),
  CONSTRAINT fk_nota_curso FOREIGN KEY (id_curso) REFERENCES curso (id_curso),
  CONSTRAINT fk_nota_alumno FOREIGN KEY (id_alumno) REFERENCES alumno (id_alumno),
  CONSTRAINT ck_nota_evaluacion CHECK (nombre_evaluacion IN ('Parcial', 'Final')),
  CONSTRAINT ck_nota_calificacion CHECK (calificacion BETWEEN 0 AND 20),
  CONSTRAINT ck_nota_ponderacion CHECK (ponderacion > 0 AND ponderacion <= 100)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- Regla: una sección regular tiene como máximo 5 cursos activos
-- ---------------------------------------------------------------------
DELIMITER $$
CREATE TRIGGER trg_curso_max_cinco
BEFORE INSERT ON curso
FOR EACH ROW
BEGIN
  IF (SELECT tipo FROM seccion WHERE id_seccion = NEW.id_seccion) = 'REGULAR'
     AND (SELECT COUNT(*) FROM curso WHERE id_seccion = NEW.id_seccion AND estado = 1) >= 5 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Una sección regular admite como máximo 5 cursos activos';
  END IF;
END$$
DELIMITER ;
