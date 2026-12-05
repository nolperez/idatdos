package pe.edu.idat.academico.dto;

import java.math.BigDecimal;

/** Fila de la vista de notas de un curso: un alumno con su nota parcial, final, promedio y condición. */
public record NotasAlumnoResponse(
        Integer alumnoId,
        String alumnoNombre,
        String alumnoEmail,
        String tipoMatricula,
        NotaResponse parcial,
        NotaResponse notaFinal,
        BigDecimal promedio,
        String condicion) {
}
