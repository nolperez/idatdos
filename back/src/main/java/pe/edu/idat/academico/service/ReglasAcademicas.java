package pe.edu.idat.academico.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import pe.edu.idat.academico.model.Alumno;
import pe.edu.idat.academico.model.Curso;
import pe.edu.idat.academico.model.Matricula;
import pe.edu.idat.academico.model.NotaCurso;
import pe.edu.idat.academico.repository.CursoRepository;
import pe.edu.idat.academico.repository.MatriculaRepository;
import pe.edu.idat.academico.repository.NotaCursoRepository;

/**
 * Reglas académicas compartidas por los servicios:
 *  - Promedio ponderado de Parcial y Final (50 % cada una) y condición del alumno.
 *  - Cursos jalados (identificados por código) para la repitencia.
 *  - Qué cursos lleva un alumno según el tipo de matrícula.
 */
@Component
public class ReglasAcademicas {

    /** Nota mínima aprobatoria en escala vigesimal: 10.5 se redondea a 11. */
    public static final BigDecimal NOTA_APROBATORIA = new BigDecimal("10.5");

    /** Resultado de un alumno en un curso. */
    public record Resultado(NotaCurso parcial, NotaCurso notaFinal, BigDecimal promedio, String condicion) {

        public boolean aprobado() {
            return "aprobado".equals(condicion);
        }

        public boolean desaprobado() {
            return "desaprobado".equals(condicion);
        }
    }

    private final NotaCursoRepository notas;
    private final MatriculaRepository matriculas;
    private final CursoRepository cursos;

    public ReglasAcademicas(NotaCursoRepository notas, MatriculaRepository matriculas, CursoRepository cursos) {
        this.notas = notas;
        this.matriculas = matriculas;
        this.cursos = cursos;
    }

    /**
     * Promedio = Σ(calificación × ponderación) / Σ ponderación, redondeado a 1 decimal.
     * Si falta Parcial o Final, el promedio queda pendiente (null).
     */
    public Resultado calcular(List<NotaCurso> notasActivas) {
        NotaCurso parcial = buscar(notasActivas, NotaCurso.PARCIAL);
        NotaCurso notaFinal = buscar(notasActivas, NotaCurso.FINAL);
        if (parcial == null || notaFinal == null) {
            return new Resultado(parcial, notaFinal, null, "pendiente");
        }
        BigDecimal suma = parcial.getCalificacion().multiply(parcial.getPonderacion())
                .add(notaFinal.getCalificacion().multiply(notaFinal.getPonderacion()));
        BigDecimal pesos = parcial.getPonderacion().add(notaFinal.getPonderacion());
        BigDecimal promedio = suma.divide(pesos, 1, RoundingMode.HALF_UP);
        return new Resultado(parcial, notaFinal, promedio,
                promedio.compareTo(NOTA_APROBATORIA) >= 0 ? "aprobado" : "desaprobado");
    }

    /** Resultados del alumno en cada curso donde tiene notas activas. */
    public Map<Curso, Resultado> resultadosDelAlumno(Alumno alumno) {
        Map<Integer, List<NotaCurso>> porCurso = notas.findByAlumnoIdAlumnoAndEstadoTrue(alumno.getIdAlumno()).stream()
                .collect(Collectors.groupingBy(n -> n.getCurso().getIdCurso()));
        Map<Curso, Resultado> resultado = new HashMap<>();
        porCurso.values().forEach(lista -> resultado.put(lista.get(0).getCurso(), calcular(lista)));
        return resultado;
    }

    /** Códigos de curso que el alumno desaprobó en una sección distinta a la indicada. */
    public Set<String> codigosDesaprobados(Alumno alumno, Integer excluirSeccionId) {
        return resultadosDelAlumno(alumno).entrySet().stream()
                .filter(e -> e.getValue().desaprobado())
                .filter(e -> !Objects.equals(e.getKey().getSeccion().getIdSeccion(), excluirSeccionId))
                .map(e -> e.getKey().getCodigo())
                .collect(Collectors.toCollection(HashSet::new));
    }

    /** Códigos de curso que el alumno ya aprobó (en cualquier periodo). */
    public Set<String> codigosAprobados(Alumno alumno) {
        return resultadosDelAlumno(alumno).entrySet().stream()
                .filter(e -> e.getValue().aprobado())
                .map(e -> e.getKey().getCodigo())
                .collect(Collectors.toCollection(HashSet::new));
    }

    /**
     * Cursos activos que lleva el alumno con esta matrícula:
     * REGULAR y REFUERZO llevan todos los cursos de la sección; REPITENCIA solo los que jaló antes.
     */
    public List<Curso> cursosDeMatricula(Matricula matricula) {
        List<Curso> deLaSeccion = cursos.findBySeccionIdSeccionAndEstadoTrueOrderByCodigo(matricula.getSeccion().getIdSeccion());
        if (matricula.getTipo() != Matricula.Tipo.REPITENCIA) {
            return deLaSeccion;
        }
        Set<String> jalados = codigosDesaprobados(matricula.getAlumno(), matricula.getSeccion().getIdSeccion());
        return deLaSeccion.stream().filter(c -> jalados.contains(c.getCodigo())).toList();
    }

    /** Matrículas activas cuyos alumnos llevan el curso (incluye repitencias solo si jalaron ese código). */
    public List<Matricula> matriculasDelCurso(Curso curso, boolean incluirUsuariosInactivos) {
        return matriculas.findBySeccionIdSeccionAndEstadoTrue(curso.getSeccion().getIdSeccion()).stream()
                .filter(m -> incluirUsuariosInactivos || m.getAlumno().getUsuario().isEstado())
                .filter(m -> m.getTipo() != Matricula.Tipo.REPITENCIA
                        || codigosDesaprobados(m.getAlumno(), curso.getSeccion().getIdSeccion()).contains(curso.getCodigo()))
                .toList();
    }

    private NotaCurso buscar(List<NotaCurso> lista, String evaluacion) {
        return lista.stream().filter(n -> n.isEstado() && evaluacion.equals(n.getNombreEvaluacion())).findFirst().orElse(null);
    }
}
