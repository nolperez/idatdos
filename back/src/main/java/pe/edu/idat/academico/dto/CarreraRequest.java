package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CarreraRequest(
        @NotBlank(message = "El código es obligatorio") @Size(max = 10, message = "El código admite máximo 10 caracteres") String codigo,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 150, message = "El nombre admite máximo 150 caracteres") String nombre,
        String descripcion,
        @NotNull(message = "Los créditos requeridos son obligatorios") @Min(value = 1, message = "Los créditos requeridos deben ser mayores a 0") Integer creditosRequeridos,
        Boolean activo) {
}
