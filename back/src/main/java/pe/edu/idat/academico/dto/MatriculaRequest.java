package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.NotNull;

public record MatriculaRequest(@NotNull(message = "Debe indicar el alumno") Integer alumnoId) {
}
