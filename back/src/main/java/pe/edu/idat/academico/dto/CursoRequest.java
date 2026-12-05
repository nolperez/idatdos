package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/** Datos del curso. El docente se registra en asignacion_curso. */
public record CursoRequest(
        @NotBlank(message = "El código es obligatorio") @Size(max = 10, message = "El código admite máximo 10 caracteres") String codigo,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 150, message = "El nombre admite máximo 150 caracteres") String nombre,
        String descripcion,
        @NotNull(message = "Los créditos son obligatorios") @Min(value = 0, message = "Los créditos deben estar entre 0 y 10")
        @Max(value = 10, message = "Los créditos deben estar entre 0 y 10") Integer creditos,
        @NotNull(message = "La fecha de inicio es obligatoria") LocalDate fechaInicio,
        @NotNull(message = "La fecha de fin es obligatoria") LocalDate fechaFin,
        @NotNull(message = "Debe indicar la sección") Integer seccionId,
        Integer docenteId,
        Boolean activo) {
}
