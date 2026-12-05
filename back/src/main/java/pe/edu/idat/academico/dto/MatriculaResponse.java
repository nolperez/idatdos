package pe.edu.idat.academico.dto;

import java.time.LocalDate;
import java.util.List;

/** Matrícula de un alumno en una sección y los códigos de curso que lleva en ella. */
public record MatriculaResponse(
        Integer id,
        Integer alumnoId,
        String alumnoNombre,
        String alumnoEmail,
        String alumnoDni,
        String carreraNombre,
        Integer seccionId,
        String seccionNombre,
        String periodo,
        String tipo,
        LocalDate fechaMatricula,
        boolean activo,
        List<String> cursos) {
}
