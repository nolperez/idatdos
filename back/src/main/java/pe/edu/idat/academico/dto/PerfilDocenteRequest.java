package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.Size;

/** Datos de la tabla docente que se envían al crear o editar un usuario con rol profesor. */
public record PerfilDocenteRequest(
        @Size(max = 150, message = "La especialidad admite máximo 150 caracteres") String especialidad,
        @Size(max = 100, message = "El grado académico admite máximo 100 caracteres") String gradoAcademico,
        @Size(max = 20, message = "El teléfono admite máximo 20 caracteres") String telefono) {
}
