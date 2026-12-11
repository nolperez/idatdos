package pe.edu.idat.academico.dto;

import java.math.BigDecimal;

/** Curso que lleva el alumno con sus notas (vista del estudiante). */
public record MiCursoResponse(
        Integer cursoId,
        String codigo,
        String nombre,
        int creditos,
        String estado,
        String seccionNombre,
        String periodo,
        Integer numeroCiclo,
        String tipoMatricula,
        String profesorNombre,
        BigDecimal notaParcial,
        BigDecimal notaFinal,
        BigDecimal ponderacionParcial,
        BigDecimal ponderacionFinal,
        BigDecimal promedio,
        String condicion) {
}
