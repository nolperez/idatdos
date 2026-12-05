package pe.edu.idat.academico.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import pe.edu.idat.academico.model.NotaCurso;

public record NotaResponse(Integer id, Integer cursoId, Integer alumnoId, String evaluacion,
                           BigDecimal calificacion, BigDecimal ponderacion, LocalDateTime fechaRegistro) {

    public static NotaResponse desde(NotaCurso nota) {
        return nota == null ? null : new NotaResponse(nota.getIdNota(), nota.getCurso().getIdCurso(),
                nota.getAlumno().getIdAlumno(), nota.getNombreEvaluacion(), nota.getCalificacion(),
                nota.getPonderacion(), nota.getFechaRegistro());
    }
}
