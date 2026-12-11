package pe.edu.idat.academico.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.idat.academico.dto.AvanceResponse;
import pe.edu.idat.academico.dto.MiCursoResponse;
import pe.edu.idat.academico.exception.ApiException;
import pe.edu.idat.academico.model.Alumno;
import pe.edu.idat.academico.model.Curso;
import pe.edu.idat.academico.model.Matricula;
import pe.edu.idat.academico.model.NotaCurso;
import pe.edu.idat.academico.repository.AlumnoRepository;
import pe.edu.idat.academico.repository.MatriculaRepository;

/** Consultas del estudiante: sus cursos con notas y su avance de créditos. Solo lectura. */
@Service
public class AlumnoService {

    private final AlumnoRepository alumnos;
    private final MatriculaRepository matriculas;
    private final ReglasAcademicas reglas;
    private final CursoService cursoService;

    public AlumnoService(AlumnoRepository alumnos, MatriculaRepository matriculas, ReglasAcademicas reglas,
                         CursoService cursoService) {
        this.alumnos = alumnos;
        this.matriculas = matriculas;
        this.reglas = reglas;
        this.cursoService = cursoService;
    }

    @Transactional(readOnly = true)
    public List<MiCursoResponse> misCursos(Integer idUsuario) {
        Alumno alumno = buscar(idUsuario);
        Map<Curso, ReglasAcademicas.Resultado> resultados = reglas.resultadosDelAlumno(alumno);
        List<MiCursoResponse> lista = new ArrayList<>();
        for (Matricula m : matriculas.findByAlumnoIdAlumnoAndEstadoTrue(alumno.getIdAlumno())) {
            if (!m.getSeccion().isEstado()) continue;
            for (Curso c : reglas.cursosDeMatricula(m)) {
                ReglasAcademicas.Resultado r = resultados.getOrDefault(c, reglas.calcular(List.of()));
                lista.add(new MiCursoResponse(c.getIdCurso(), c.getCodigo(), c.getNombre(), c.getCreditos(),
                        c.getEstadoProgramacion().getValor(), m.getSeccion().getNombreSeccion(), m.getSeccion().getPeriodoAcademico(),
                        m.getSeccion().getNumeroCiclo(), m.getTipo().name(),
                        cursoService.docenteActivo(c).map(d -> d.getUsuario().getNombreCompleto()).orElse(null),
                        calificacion(r.parcial()), calificacion(r.notaFinal()),
                        ponderacion(r.parcial()), ponderacion(r.notaFinal()), r.promedio(), r.condicion()));
            }
        }
        lista.sort(Comparator.comparing(MiCursoResponse::periodo).reversed().thenComparing(MiCursoResponse::codigo));
        return lista;
    }

    /** Créditos aprobados (cada código de curso cuenta una sola vez) frente a los requeridos por la carrera. */
    @Transactional(readOnly = true)
    public AvanceResponse avance(Integer idUsuario) {
        Alumno alumno = buscar(idUsuario);
        Map<String, Integer> creditosPorCodigo = new HashMap<>();
        reglas.resultadosDelAlumno(alumno).forEach((curso, resultado) -> {
            if (resultado.aprobado() && curso.getCreditos() > 0) {
                creditosPorCodigo.merge(curso.getCodigo(), curso.getCreditos(), Math::max);
            }
        });
        Set<String> pendientes = reglas.codigosDesaprobados(alumno, null);
        pendientes.removeAll(reglas.codigosAprobados(alumno));

        int aprobados = creditosPorCodigo.values().stream().mapToInt(Integer::intValue).sum();
        int requeridos = alumno.getCarrera().getCreditosRequeridos();
        Integer cicloActual = matriculas.findByAlumnoIdAlumnoAndEstadoTrue(alumno.getIdAlumno()).stream()
                .filter(m -> m.getTipo() == Matricula.Tipo.REGULAR)
                .map(m -> m.getSeccion().getNumeroCiclo())
                .max(Integer::compare)
                .orElse(null);
        return new AvanceResponse(alumno.getCarrera().getNombre(), requeridos, aprobados, creditosPorCodigo.size(),
                pendientes.stream().sorted().toList(), cicloActual, aprobados >= requeridos && pendientes.isEmpty());
    }

    private Alumno buscar(Integer idUsuario) {
        return alumnos.findByUsuarioIdUsuario(idUsuario)
                .orElseThrow(() -> ApiException.noEncontrado("El usuario no tiene perfil de alumno"));
    }

    private java.math.BigDecimal calificacion(NotaCurso nota) {
        return nota == null ? null : nota.getCalificacion();
    }

    private java.math.BigDecimal ponderacion(NotaCurso nota) {
        return nota == null ? null : nota.getPonderacion();
    }
}
