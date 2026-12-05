package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record NotaActualizarRequest(
        @NotNull(message = "La calificación es obligatoria")
        @DecimalMin(value = "0", message = "La calificación debe estar entre 0 y 20")
        @DecimalMax(value = "20", message = "La calificación debe estar entre 0 y 20") BigDecimal calificacion) {
}
