package pe.edu.idat.academico.dto;

import java.util.List;

/** Avance del alumno en su carrera: créditos aprobados frente a los requeridos para el título. */
public record AvanceResponse(
        String carreraNombre,
        int creditosRequeridos,
        int creditosAprobados,
        int cursosAprobados,
        List<String> cursosPendientesDeAprobar,
        Integer cicloActual,
        boolean aptoParaTitulo) {
}
