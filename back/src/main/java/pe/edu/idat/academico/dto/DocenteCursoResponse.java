package pe.edu.idat.academico.dto;

/** Curso asignado al docente con el avance de calificación. */
public record DocenteCursoResponse(CursoResponse curso, int alumnos, int calificados) {
}
