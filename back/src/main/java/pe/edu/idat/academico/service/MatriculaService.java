package pe.edu.idat.academico.service;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.idat.academico.dto.MatriculaResponse;
import pe.edu.idat.academico.exception.ApiException;
import pe.edu.idat.academico.model.Alumno;
import pe.edu.idat.academico.model.Curso;
import pe.edu.idat.academico.model.Matricula;
import pe.edu.idat.academico.model.Seccion;
import pe.edu.idat.academico.repository.AlumnoRepository;
import pe.edu.idat.academico.repository.CursoRepository;
import pe.edu.idat.academico.repository.MatriculaRepository;

/**
 * Matrícula de alumnos en secciones. El tipo se determina automáticamente:
 *  - Sección de refuerzo → REFUERZO.
 *  - Sección de un ciclo anterior al actual del alumno → REPITENCIA (solo si jaló algún curso de ese ciclo).
 *  - En otro caso → REGULAR (una por periodo; puede avanzar aunque tenga cursos jalados).
 */
@Service
public class MatriculaService {

    private final MatriculaRepository matriculas;
    private final AlumnoRepository alumnos;
    private final CursoRepository cursos;
    private final SeccionService seccionService;
    private final ReglasAcademicas reglas;

    public MatriculaService(MatriculaRepository matriculas, AlumnoRepository alumnos, CursoRepository cursos,
                            SeccionService seccionService, ReglasAcademicas reglas) {
        this.matriculas = matriculas;
        this.alumnos = alumnos;
        this.cursos = cursos;
        this.seccionService = seccionService;
        this.reglas = reglas;
    }

    @Transactional(readOnly = true)
    public List<MatriculaResponse> listarPorSeccion(Integer seccionId) {
        seccionService.buscar(seccionId);
        return matriculas.findBySeccionIdSeccionOrderByAlumnoUsuarioApellido(seccionId).stream().map(this::aRespuesta).toList();
    }

    @Transactional
    public MatriculaResponse matricular(Integer seccionId, Integer alumnoId) {
        Seccion seccion = seccionService.buscar(seccionId);
        Alumno alumno = alumnos.findById(alumnoId).orElseThrow(() -> ApiException.solicitudInvalida("El alumno no existe"));

        if (!seccion.isEstado()) throw ApiException.solicitudInvalida("La sección está inactiva");
        if (!alumno.getUsuario().isEstado()) throw ApiException.solicitudInvalida("El alumno está inactivo");

        Optional<Matricula> existente = matriculas.findByAlumnoIdAlumnoAndSeccionIdSeccion(alumnoId, seccionId);
        if (existente.isPresent() && existente.get().isEstado()) {
            throw ApiException.conflicto("El alumno ya está matriculado en esta sección");
        }
        if (matriculas.countBySeccionIdSeccionAndEstadoTrue(seccionId) >= seccion.getCapacidadMaxima()) {
            throw ApiException.conflicto("La sección no tiene vacantes disponibles");
        }

        Matricula.Tipo tipo = determinarTipo(alumno, seccion);
        // Una matrícula retirada antes se reactiva (nada se elimina)
        Matricula matricula = existente.orElseGet(() -> new Matricula(alumno, seccion, tipo));
        matricula.setTipo(tipo);
        matricula.setEstado(true);
        return aRespuesta(matriculas.save(matricula));
    }

    /** Retirar desactiva la matrícula; las notas del alumno se conservan. */
    @Transactional
    public void retirar(Integer matriculaId) {
        buscar(matriculaId).setEstado(false);
    }

    private Matricula.Tipo determinarTipo(Alumno alumno, Seccion seccion) {
        if (seccion.esRefuerzo()) {
            return Matricula.Tipo.REFUERZO;
        }
        if (!seccion.getCarrera().getIdCarrera().equals(alumno.getCarrera().getIdCarrera())) {
            throw ApiException.solicitudInvalida("La sección pertenece a otra carrera que la del alumno");
        }
        List<Matricula> regulares = matriculas.findByAlumnoIdAlumnoAndEstadoTrue(alumno.getIdAlumno()).stream()
                .filter(m -> m.getTipo() == Matricula.Tipo.REGULAR)
                .toList();
        int cicloActual = regulares.stream().mapToInt(m -> m.getSeccion().getNumeroCiclo()).max().orElse(0);
        boolean regularEnElPeriodo = regulares.stream()
                .anyMatch(m -> m.getSeccion().getPeriodoAcademico().equals(seccion.getPeriodoAcademico()));

        if (seccion.getNumeroCiclo() < cicloActual || (regularEnElPeriodo && seccion.getNumeroCiclo() <= cicloActual)) {
            // Repitencia: debe haber jalado algún curso de ese ciclo que se dicte en esta sección
            Set<String> jalados = reglas.codigosDesaprobados(alumno, seccion.getIdSeccion());
            jalados.removeAll(reglas.codigosAprobados(alumno));
            boolean tieneQueRepetir = cursos.findBySeccionIdSeccionAndEstadoTrueOrderByCodigo(seccion.getIdSeccion()).stream()
                    .map(Curso::getCodigo).anyMatch(jalados::contains);
            if (!tieneQueRepetir) {
                throw ApiException.solicitudInvalida("El alumno no tiene cursos desaprobados del ciclo " + seccion.getNumeroCiclo()
                        + " que se dicten en esta sección");
            }
            return Matricula.Tipo.REPITENCIA;
        }
        if (regularEnElPeriodo) {
            throw ApiException.conflicto("El alumno ya tiene una matrícula regular en el periodo " + seccion.getPeriodoAcademico());
        }
        return Matricula.Tipo.REGULAR;
    }

    private Matricula buscar(Integer id) {
        return matriculas.findById(id).orElseThrow(() -> ApiException.noEncontrado("Matrícula no encontrada"));
    }

    MatriculaResponse aRespuesta(Matricula m) {
        Alumno a = m.getAlumno();
        Seccion s = m.getSeccion();
        List<String> codigos = reglas.cursosDeMatricula(m).stream().map(Curso::getCodigo).toList();
        return new MatriculaResponse(m.getIdMatricula(), a.getIdAlumno(), a.getUsuario().getNombreCompleto(),
                a.getUsuario().getEmail(), a.getUsuario().getDni(), a.getCarrera().getNombre(), s.getIdSeccion(),
                s.getNombreSeccion(), s.getPeriodoAcademico(), m.getTipo().name(), m.getFechaMatricula(), m.isEstado(), codigos);
    }
}
