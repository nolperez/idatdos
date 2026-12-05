-- =====================================================================
-- Gestión Académica IDAT · Datos de prueba (ficticios)
-- Ejecutar después de 01_esquema.sql
-- Contraseñas de demostración: Admin123 / Profe123 / Estu123 (hash BCrypt)
-- Las fechas son relativas a hoy para que siempre haya cursos
-- finalizados, en curso y próximos a iniciar.
-- =====================================================================
USE gestion_academica;

INSERT INTO rol (id_rol, nombre_rol, descripcion) VALUES
  (1, 'ADMIN', 'Administra usuarios, carreras, secciones, cursos y matrículas'),
  (2, 'PROFESOR', 'Docente: consulta sus cursos y alumnos y registra sus notas'),
  (3, 'ESTUDIANTE', 'Alumno: consulta sus cursos, sus notas y su avance de créditos');

INSERT INTO usuario (id_usuario, dni, nombre, apellido, email, password_hash, estado, id_rol) VALUES
  (1, '70000001', 'Ana', 'Torres Ramírez', 'admin@idat.edu.pe', '$2a$10$AJdMah/Jl59cDWQIPagBNuKpjSR2tLdyvf14GqGHCLNqMzbYRtjti', 1, 1),
  (2, '70000002', 'Carlos', 'Mendoza Ruiz', 'profesor@idat.edu.pe', '$2a$10$AaKh7mXTi8JBdjiHq931/OnboRJ86HAOOW/8hxYYxatUR2ee.eEBW', 1, 2),
  (3, '70000003', 'Jorge', 'Salazar Vega', 'jsalazar@idat.edu.pe', '$2a$10$AaKh7mXTi8JBdjiHq931/OnboRJ86HAOOW/8hxYYxatUR2ee.eEBW', 1, 2),
  (4, '70000004', 'Rosa', 'Paredes Díaz', 'rparedes@idat.edu.pe', '$2a$10$AaKh7mXTi8JBdjiHq931/OnboRJ86HAOOW/8hxYYxatUR2ee.eEBW', 1, 2),
  (5, '70000005', 'Lucía', 'Quispe Flores', 'estudiante@idat.edu.pe', '$2a$10$hBqMaaRu6e8eM/272yfv7.uLj1E6v7nZPsUkigY3Kee4FUqsMLx7e', 1, 3),
  (6, '70000006', 'Diego', 'Ramos Paredes', 'dramos@idat.edu.pe', '$2a$10$hBqMaaRu6e8eM/272yfv7.uLj1E6v7nZPsUkigY3Kee4FUqsMLx7e', 1, 3),
  (7, '70000007', 'María', 'Huamán Castro', 'mhuaman@idat.edu.pe', '$2a$10$hBqMaaRu6e8eM/272yfv7.uLj1E6v7nZPsUkigY3Kee4FUqsMLx7e', 0, 3),
  (8, '70000008', 'Valeria', 'Rojas León', 'vrojas@idat.edu.pe', '$2a$10$hBqMaaRu6e8eM/272yfv7.uLj1E6v7nZPsUkigY3Kee4FUqsMLx7e', 1, 3);

INSERT INTO carrera (id_carrera, codigo, nombre, descripcion, creditos_requeridos) VALUES
  (1, 'SIS', 'Desarrollo de Sistemas de Información', 'Análisis, desarrollo e implementación de software.', 160),
  (2, 'DIS', 'Diseño Gráfico Digital', 'Comunicación visual y producción digital.', 150);

INSERT INTO docente (id_docente, id_usuario, especialidad, grado_academico, telefono) VALUES
  (1, 2, 'Ingeniería de Software', 'Magíster', '987654321'),
  (2, 3, 'Base de Datos', 'Ingeniero', '987654322'),
  (3, 4, 'Diseño Gráfico', 'Licenciada', '987654323');

INSERT INTO alumno (id_alumno, id_usuario, id_carrera, dni_apoderado, telefono, fecha_nacimiento) VALUES
  (1, 5, 1, '40000005', '912345671', '2004-05-14'),
  (2, 6, 1, NULL, '912345672', '2003-09-02'),
  (3, 7, 1, NULL, '912345673', '2004-01-20'),
  (4, 8, 2, '40000008', '912345674', '2005-03-11');

INSERT INTO seccion (id_seccion, id_carrera, nombre_seccion, periodo_academico, numero_ciclo, tipo, capacidad_maxima) VALUES
  (1, 1, 'SIS-C3', '2026-I', 3, 'REGULAR', 30),
  (2, 1, 'SIS-C4', '2026-II', 4, 'REGULAR', 30),
  (3, 1, 'SIS-C3', '2026-II', 3, 'REGULAR', 30),
  (4, 1, 'SIS-C5', '2027-I', 5, 'REGULAR', 30),
  (5, 2, 'DIS-C1', '2026-II', 1, 'REGULAR', 25),
  (6, NULL, 'REF-MAT', '2026-II', NULL, 'REFUERZO', 20);

-- Cursos: 5 por sección regular; el de refuerzo no da créditos
INSERT INTO curso (id_curso, id_seccion, codigo, nombre, descripcion, creditos, fecha_inicio, fecha_fin) VALUES
  -- Ciclo 3 · 2026-I (finalizado)
  (1, 1, 'SIS301', 'Programación Orientada a Objetos', 'Clases, herencia y polimorfismo.', 4, CURDATE() - INTERVAL 260 DAY, CURDATE() - INTERVAL 140 DAY),
  (2, 1, 'SIS302', 'Base de Datos 1', 'Modelo relacional y SQL.', 4, CURDATE() - INTERVAL 260 DAY, CURDATE() - INTERVAL 140 DAY),
  (3, 1, 'SIS303', 'Estadística Aplicada', 'Estadística descriptiva e inferencial.', 3, CURDATE() - INTERVAL 260 DAY, CURDATE() - INTERVAL 140 DAY),
  (4, 1, 'SIS304', 'Diseño Web', 'HTML, CSS y diseño adaptable.', 3, CURDATE() - INTERVAL 260 DAY, CURDATE() - INTERVAL 140 DAY),
  (5, 1, 'SIS305', 'Comunicación Efectiva', 'Comunicación oral y escrita.', 2, CURDATE() - INTERVAL 260 DAY, CURDATE() - INTERVAL 140 DAY),
  -- Ciclo 4 · 2026-II (en curso)
  (6, 2, 'SIS401', 'Desarrollo de Interfaces 3', 'Aplicaciones SPA con Angular.', 4, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (7, 2, 'SIS402', 'Base de Datos 2', 'Modelado avanzado y procedimientos.', 4, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (8, 2, 'SIS403', 'Arquitectura de Software', 'Patrones y buenas prácticas.', 3, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (9, 2, 'SIS404', 'Redes y Comunicaciones', 'Fundamentos de redes.', 3, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (10, 2, 'SIS405', 'Ética Profesional', 'Ética en la profesión.', 2, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  -- Ciclo 3 · 2026-II (en curso; aquí se repiten los cursos jalados del ciclo 3)
  (11, 3, 'SIS301', 'Programación Orientada a Objetos', 'Clases, herencia y polimorfismo.', 4, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (12, 3, 'SIS302', 'Base de Datos 1', 'Modelo relacional y SQL.', 4, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (13, 3, 'SIS303', 'Estadística Aplicada', 'Estadística descriptiva e inferencial.', 3, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (14, 3, 'SIS304', 'Diseño Web', 'HTML, CSS y diseño adaptable.', 3, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (15, 3, 'SIS305', 'Comunicación Efectiva', 'Comunicación oral y escrita.', 2, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  -- Ciclo 5 · 2027-I (próximo a iniciar)
  (16, 4, 'SIS501', 'Desarrollo Móvil', 'Aplicaciones para Android e iOS.', 4, CURDATE() + INTERVAL 3 DAY, CURDATE() + INTERVAL 120 DAY),
  (17, 4, 'SIS502', 'Análisis de Datos', 'Tableros e indicadores.', 3, CURDATE() + INTERVAL 3 DAY, CURDATE() + INTERVAL 120 DAY),
  (18, 4, 'SIS503', 'Seguridad Informática', 'Protección de sistemas.', 3, CURDATE() + INTERVAL 3 DAY, CURDATE() + INTERVAL 120 DAY),
  (19, 4, 'SIS504', 'Gestión de Proyectos', 'Metodologías ágiles.', 3, CURDATE() + INTERVAL 20 DAY, CURDATE() + INTERVAL 120 DAY),
  (20, 4, 'SIS505', 'Taller de Investigación', 'Proyecto aplicado.', 2, CURDATE() + INTERVAL 20 DAY, CURDATE() + INTERVAL 120 DAY),
  -- Diseño Gráfico · Ciclo 1 · 2026-II
  (21, 5, 'DIS101', 'Fundamentos del Diseño', 'Principios de composición.', 4, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (22, 5, 'DIS102', 'Dibujo Digital', 'Ilustración con tableta.', 4, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (23, 5, 'DIS103', 'Teoría del Color', 'Color y percepción.', 3, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (24, 5, 'DIS104', 'Tipografía', 'Uso de fuentes y jerarquía.', 3, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  (25, 5, 'DIS105', 'Historia del Arte', 'Movimientos artísticos.', 2, CURDATE() - INTERVAL 100 DAY, CURDATE() + INTERVAL 21 DAY),
  -- Refuerzo (fuera de los ciclos, sin créditos)
  (26, 6, 'REF01', 'Matemática Básica', 'Nivelación en matemática.', 0, CURDATE() - INTERVAL 60 DAY, CURDATE() + INTERVAL 21 DAY);

-- Asignaciones: la primera fila es historial (curso 7 reasignado de Jorge a Carlos)
INSERT INTO asignacion_curso (id_docente, id_curso, estado, fecha_asignacion) VALUES
  (2, 7, 0, NOW() - INTERVAL 120 DAY);
INSERT INTO asignacion_curso (id_docente, id_curso) VALUES
  (1, 1), (1, 2), (1, 6), (1, 7), (1, 11), (1, 12), (1, 16),
  (2, 3), (2, 4), (2, 5), (2, 8), (2, 9), (2, 10), (2, 13), (2, 14), (2, 15),
  (2, 17), (2, 18), (2, 19), (2, 20), (2, 26),
  (3, 21), (3, 22), (3, 23), (3, 24), (3, 25);

INSERT INTO matricula (id_alumno, id_seccion, tipo, fecha_matricula) VALUES
  (1, 1, 'REGULAR', CURDATE() - INTERVAL 270 DAY),
  (2, 1, 'REGULAR', CURDATE() - INTERVAL 270 DAY),
  (3, 1, 'REGULAR', CURDATE() - INTERVAL 270 DAY),
  (1, 2, 'REGULAR', CURDATE() - INTERVAL 110 DAY),
  (2, 2, 'REGULAR', CURDATE() - INTERVAL 110 DAY),
  (1, 3, 'REPITENCIA', CURDATE() - INTERVAL 110 DAY),  -- Lucía repite SIS303
  (4, 5, 'REGULAR', CURDATE() - INTERVAL 110 DAY),
  (2, 6, 'REFUERZO', CURDATE() - INTERVAL 70 DAY);

INSERT INTO nota_curso (id_curso, id_alumno, nombre_evaluacion, calificacion) VALUES
  -- Ciclo 3 · 2026-I: Lucía jala SIS303 (promedio 8.5)
  (1, 1, 'Parcial', 14), (1, 1, 'Final', 16),
  (2, 1, 'Parcial', 15), (2, 1, 'Final', 13),
  (3, 1, 'Parcial', 8),  (3, 1, 'Final', 9),
  (4, 1, 'Parcial', 12), (4, 1, 'Final', 14),
  (5, 1, 'Parcial', 16), (5, 1, 'Final', 17),
  (1, 2, 'Parcial', 12), (1, 2, 'Final', 13),
  (2, 2, 'Parcial', 11), (2, 2, 'Final', 12),
  (3, 2, 'Parcial', 13), (3, 2, 'Final', 14),
  (4, 2, 'Parcial', 15), (4, 2, 'Final', 16),
  (5, 2, 'Parcial', 14), (5, 2, 'Final', 15),
  (1, 3, 'Parcial', 9),  (1, 3, 'Final', 10),
  (2, 3, 'Parcial', 12), (2, 3, 'Final', 11),
  (3, 3, 'Parcial', 10), (3, 3, 'Final', 12),
  (4, 3, 'Parcial', 13), (4, 3, 'Final', 13),
  (5, 3, 'Parcial', 11), (5, 3, 'Final', 12),
  -- Ciclo 4 · 2026-II (en curso)
  (6, 1, 'Parcial', 15), (7, 1, 'Parcial', 13), (8, 1, 'Parcial', 16),
  (6, 2, 'Parcial', 12), (6, 2, 'Final', 13), (7, 2, 'Parcial', 11), (9, 2, 'Parcial', 14),
  -- Repitencia de Lucía en SIS303 (2026-II)
  (13, 1, 'Parcial', 13),
  -- Diseño Gráfico
  (21, 4, 'Parcial', 16), (22, 4, 'Parcial', 14),
  -- Refuerzo
  (26, 2, 'Parcial', 14);
