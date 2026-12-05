package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Sección regular (ciclo de una carrera) o de refuerzo (sin carrera ni ciclo). */
public record SeccionRequest(
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 50, message = "El nombre admite máximo 50 caracteres") String nombre,
        @NotBlank(message = "El periodo es obligatorio") @Pattern(regexp = "^[0-9]{4}-(I|II|III)$", message = "El periodo debe tener el formato 2026-I o 2026-II") String periodo,
        @NotBlank(message = "El tipo es obligatorio") @Pattern(regexp = "REGULAR|REFUERZO", message = "El tipo debe ser REGULAR o REFUERZO") String tipo,
        @Min(value = 1, message = "El ciclo debe estar entre 1 y 8") @Max(value = 8, message = "El ciclo debe estar entre 1 y 8") Integer numeroCiclo,
        Integer carreraId,
        @NotNull(message = "La capacidad es obligatoria") @Min(value = 1, message = "La capacidad debe ser mayor a 0") Integer capacidadMaxima,
        Boolean activo) {
}
