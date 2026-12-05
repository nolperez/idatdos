package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;

/** Registro de una nota: el alumno, la evaluación (Parcial o Final) y la calificación 0–20. */
public record NotaRequest(
        @NotNull(message = "Debe indicar el alumno") Integer alumnoId,
        @NotNull(message = "Debe indicar la evaluación")
        @Pattern(regexp = "Parcial|Final", message = "La evaluación debe ser Parcial o Final") String evaluacion,
        @NotNull(message = "La calificación es obligatoria")
        @DecimalMin(value = "0", message = "La calificación debe estar entre 0 y 20")
        @DecimalMax(value = "20", message = "La calificación debe estar entre 0 y 20") BigDecimal calificacion) {
}
