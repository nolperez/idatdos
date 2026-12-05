package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/** Datos de la tabla alumno que se envían al crear o editar un usuario con rol estudiante. */
public record PerfilAlumnoRequest(
        @NotNull(message = "Debe indicar la carrera del alumno") Integer carreraId,
        @Pattern(regexp = "^$|^[0-9]{8}$", message = "El DNI del apoderado debe tener 8 dígitos") String dniApoderado,
        @Size(max = 20, message = "El teléfono admite máximo 20 caracteres") String telefono,
        @Past(message = "La fecha de nacimiento debe ser anterior a hoy") LocalDate fechaNacimiento) {
}
