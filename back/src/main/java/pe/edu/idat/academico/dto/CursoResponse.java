package pe.edu.idat.academico.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Curso con su sección (ciclo y periodo) y el docente de su asignación activa. */
public record CursoResponse(
        Integer id,
        String codigo,
        String nombre,
        String descripcion,
        int creditos,
        int cupos,
        long matriculados,
        Integer docenteId,
        Integer profesorId,
        String profesorNombre,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        String estado,
        boolean activo,
        LocalDateTime fechaCreacion,
        Integer seccionId,
        String seccionNombre,
        String periodo,
        Integer numeroCiclo,
        String tipoSeccion,
        String carreraNombre) {
}
