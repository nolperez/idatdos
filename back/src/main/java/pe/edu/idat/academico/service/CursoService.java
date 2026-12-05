package pe.edu.idat.academico.service;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.idat.academico.dto.CursoRequest;
import pe.edu.idat.academico.dto.CursoResponse;
import pe.edu.idat.academico.dto.DocenteCursoResponse;
import pe.edu.idat.academico.exception.ApiException;
import pe.edu.idat.academico.model.AsignacionCurso;
import pe.edu.idat.academico.model.Curso;
import pe.edu.idat.academico.model.Docente;
import pe.edu.idat.academico.model.Matricula;
import pe.edu.idat.academico.model.Seccion;
import pe.edu.idat.academico.model.TipoRol;
import pe.edu.idat.academico.repository.AlumnoRepository;
import pe.edu.idat.academico.repository.MatriculaRepository;
import pe.edu.idat.academico.repository.AsignacionCursoRepository;
import pe.edu.idat.academico.repository.CursoRepository;
import pe.edu.idat.academico.repository.DocenteRepository;
import pe.edu.idat.academico.repository.NotaCursoRepository;
import pe.edu.idat.academico.security.UsuarioAutenticado;

/**
 * Cursos y su asignación de docente. Visibilidad:
 *  - Administrador: todos, incluidos los inactivos.
 *  - Docente: solo los cursos que tiene asignados (asignacion_curso activa).
 *  - Alumno: solo los cursos que lleva según sus matrículas activas.
 */
@Service
public class CursoService {

    private final CursoRepository cursos;
    private final AsignacionCursoRepository asignaciones;
    private final DocenteRepository docentes;
    private final NotaCursoRepository notas;
    private final SeccionService seccionService;
    private final ReglasAcademicas reglas;
    private final AlumnoRepository alumnos;
    private final MatriculaRepository matriculas;

    public CursoService(CursoRepository cursos, AsignacionCursoRepository asignaciones, DocenteRepository docentes,
                        NotaCursoRepository notas, SeccionService seccionService, ReglasAcademicas reglas,
                        AlumnoRepository alumnos, MatriculaRepository matriculas) {
        this.cursos = cursos;
        this.asignaciones = asignaciones;
        this.docentes = docentes;
        this.notas = notas;
        this.seccionService = seccionService;
        this.reglas = reglas;
        this.alumnos = alumnos;
        this.matriculas = matriculas;
    }

    @Transactional(readOnly = true)
    public List<CursoResponse> listar(UsuarioAutenticado actual, Integer seccionId) {
        List<Curso> lista = seccionId != null
                ? cursos.findBySeccionIdSeccionOrderByCodigo(seccionId)
                : cursos.findAllByOrderBySeccionPeriodoAcademicoDescCodigo();
        if (actual.es(TipoRol.ADMIN)) {
            return lista.stream().map(this::aRespuesta).toList();
        }
        Set<Integer> visibles = idsVisibles(actual);
        return lista.stream()
                .filter(c -> c.isEstado() && c.getSeccion().isEstado() && visibles.contains(c.getIdCurso()))
                .map(this::aRespuesta)
                .toList();
    }

    @Transactional(readOnly = true)
    public CursoResponse obtener(Integer id, UsuarioAutenticado actual) {
        Curso curso = buscar(id);
        if (!actual.es(TipoRol.ADMIN)) {
            if (!curso.isEstado() || !curso.getSeccion().isEstado()) {
                throw ApiException.noEncontrado("Curso no encontrado");
            }
            if (!idsVisibles(actual).contains(id)) {
                throw new AccessDeniedException("El curso no está asignado al usuario");
            }
        }
        return aRespuesta(curso);
    }

    // Cursos del docente (asignaciones activas) o del alumno (cursos de sus matrículas activas)
    private Set<Integer> idsVisibles(UsuarioAutenticado actual) {
        if (actual.es(TipoRol.PROFESOR)) {
            return docentes.findByUsuarioIdUsuario(actual.id())
                    .map(d -> asignaciones.findByDocenteIdDocenteAndEstadoTrue(d.getIdDocente()).stream()
                            .map(a -> a.getCurso().getIdCurso()).collect(Collectors.toSet()))
                    .orElse(Set.of());
        }
        return alumnos.findByUsuarioIdUsuario(actual.id())
                .map(a -> matriculas.findByAlumnoIdAlumnoAndEstadoTrue(a.getIdAlumno()).stream()
                        .filter(m -> m.getSeccion().isEstado())
                        .flatMap(m -> reglas.cursosDeMatricula(m).stream())
                        .map(Curso::getIdCurso)
                        .filter(Objects::nonNull)
                        .collect(Collectors.toSet()))
                .orElse(Set.of());
    }

    /** Cursos con asignación activa del docente, con el avance de calificación. */
    @Transactional(readOnly = true)
    public List<DocenteCursoResponse> cursosDelDocente(Integer idUsuario) {
        Docente docente = docentes.findByUsuarioIdUsuario(idUsuario)
                .orElseThrow(() -> ApiException.noEncontrado("El usuario no tiene perfil de docente"));
        return asignaciones.findByDocenteIdDocenteAndEstadoTrue(docente.getIdDocente()).stream()
                .map(AsignacionCurso::getCurso)
                .filter(c -> c.isEstado() && c.getSeccion().isEstado())
                .map(c -> {
                    List<Matricula> alumnos = reglas.matriculasDelCurso(c, false);
                    var notasDelCurso = notas.findByCursoIdCursoAndEstadoTrue(c.getIdCurso());
                    int calificados = (int) alumnos.stream()
                            .filter(m -> reglas.calcular(notasDelCurso.stream()
                                    .filter(n -> n.getAlumno().getIdAlumno().equals(m.getAlumno().getIdAlumno())).toList()).promedio() != null)
                            .count();
                    return new DocenteCursoResponse(aRespuesta(c), alumnos.size(), calificados);
                })
                .toList();
    }

    @Transactional
    public CursoResponse crear(CursoRequest datos) {
        Seccion seccion = seccionService.buscar(datos.seccionId());
        validar(datos, seccion, null);
        if (!seccion.esRefuerzo() && cursos.countBySeccionIdSeccionAndEstadoTrue(seccion.getIdSeccion()) >= Seccion.MAX_CURSOS_REGULAR) {
            throw ApiException.solicitudInvalida("Una sección regular admite como máximo 5 cursos activos");
        }
        Curso curso = new Curso(seccion, datos.codigo().trim().toUpperCase(), datos.nombre().trim());
        aplicar(curso, datos, seccion);
        cursos.save(curso);
        asignarDocente(curso, datos.docenteId());
        return aRespuesta(curso);
    }

    @Transactional
    public CursoResponse actualizar(Integer id, CursoRequest datos) {
        Curso curso = buscar(id);
        Seccion seccion = seccionService.buscar(datos.seccionId());
        validar(datos, seccion, id);
        boolean cambiaDeSeccion = !seccion.getIdSeccion().equals(curso.getSeccion().getIdSeccion());
        boolean seReactiva = !curso.isEstado() && (datos.activo() == null || datos.activo());
        if ((cambiaDeSeccion || seReactiva) && !seccion.esRefuerzo()
                && cursos.countBySeccionIdSeccionAndEstadoTrue(seccion.getIdSeccion()) >= Seccion.MAX_CURSOS_REGULAR) {
            throw ApiException.solicitudInvalida("La sección de destino ya tiene 5 cursos activos");
        }
        if (cambiaDeSeccion && !notas.findByCursoIdCursoAndEstadoTrue(id).isEmpty()) {
            throw ApiException.conflicto("El curso ya tiene notas registradas; no puede cambiar de sección");
        }
        curso.setSeccion(seccion);
        curso.setCodigo(datos.codigo().trim().toUpperCase());
        curso.setNombre(datos.nombre().trim());
        aplicar(curso, datos, seccion);
        asignarDocente(curso, datos.docenteId());
        return aRespuesta(curso);
    }

    /** "Eliminar" desactiva el curso: deja de verse para docentes y alumnos, pero se conserva con sus notas. */
    @Transactional
    public void desactivar(Integer id) {
        buscar(id).setEstado(false);
    }

    @Transactional
    public CursoResponse reactivar(Integer id) {
        Curso curso = buscar(id);
        if (!curso.isEstado() && !curso.getSeccion().esRefuerzo()
                && cursos.countBySeccionIdSeccionAndEstadoTrue(curso.getSeccion().getIdSeccion()) >= Seccion.MAX_CURSOS_REGULAR) {
            throw ApiException.solicitudInvalida("La sección ya tiene 5 cursos activos");
        }
        curso.setEstado(true);
        return aRespuesta(curso);
    }

    public Curso buscar(Integer id) {
        return cursos.findById(id).orElseThrow(() -> ApiException.noEncontrado("Curso no encontrado"));
    }

    /** Docente con asignación activa en el curso, si existe. */
    public Optional<Docente> docenteActivo(Curso curso) {
        return asignaciones.findByCursoIdCursoAndEstadoTrue(curso.getIdCurso()).map(AsignacionCurso::getDocente);
    }

    // Al cambiar de docente, la asignación anterior queda inactiva como historial
    private void asignarDocente(Curso curso, Integer docenteId) {
        Optional<AsignacionCurso> actual = asignaciones.findByCursoIdCursoAndEstadoTrue(curso.getIdCurso());
        if (actual.isPresent() && actual.get().getDocente().getIdDocente().equals(docenteId)) {
            return;
        }
        actual.ifPresent(a -> {
            a.setEstado(false);
            asignaciones.saveAndFlush(a);
        });
        if (docenteId != null) {
            Docente docente = docentes.findById(docenteId)
                    .orElseThrow(() -> ApiException.solicitudInvalida("El docente no existe"));
            if (!docente.getUsuario().isEstado()) {
                throw ApiException.solicitudInvalida("Solo se puede asignar un docente activo");
            }
            asignaciones.save(new AsignacionCurso(docente, curso));
        }
    }

    private void validar(CursoRequest datos, Seccion seccion, Integer idCurso) {
        if (datos.fechaFin().isBefore(datos.fechaInicio())) {
            throw ApiException.solicitudInvalida("La fecha de fin no puede ser anterior a la de inicio");
        }
        if (!seccion.isEstado()) {
            throw ApiException.solicitudInvalida("La sección está inactiva");
        }
        if (!seccion.esRefuerzo() && datos.creditos() < 1) {
            throw ApiException.solicitudInvalida("Un curso de ciclo debe tener al menos 1 crédito");
        }
        boolean codigoUsado = idCurso == null
                ? cursos.existsBySeccionIdSeccionAndCodigoIgnoreCase(seccion.getIdSeccion(), datos.codigo().trim())
                : cursos.existsBySeccionIdSeccionAndCodigoIgnoreCaseAndIdCursoNot(seccion.getIdSeccion(), datos.codigo().trim(), idCurso);
        if (codigoUsado) {
            throw ApiException.conflicto("La sección ya tiene un curso con ese código");
        }
    }

    private void aplicar(Curso curso, CursoRequest datos, Seccion seccion) {
        curso.setDescripcion(datos.descripcion() == null || datos.descripcion().isBlank() ? null : datos.descripcion().trim());
        // Los cursos de refuerzo no dan créditos
        curso.setCreditos(seccion.esRefuerzo() ? 0 : datos.creditos());
        curso.setFechaInicio(datos.fechaInicio());
        curso.setFechaFin(datos.fechaFin());
        curso.setEstado(datos.activo() == null || datos.activo());
    }

    public CursoResponse aRespuesta(Curso c) {
        Seccion s = c.getSeccion();
        Optional<Docente> docente = docenteActivo(c);
        return new CursoResponse(c.getIdCurso(), c.getCodigo(), c.getNombre(), c.getDescripcion(), c.getCreditos(),
                s.getCapacidadMaxima(), reglas.matriculasDelCurso(c, false).size(),
                docente.map(Docente::getIdDocente).orElse(null),
                docente.map(d -> d.getUsuario().getIdUsuario()).orElse(null),
                docente.map(d -> d.getUsuario().getNombreCompleto()).orElse(null),
                c.getFechaInicio(), c.getFechaFin(), c.getEstadoProgramacion().getValor(), c.isEstado(), c.getFechaCreacion(),
                s.getIdSeccion(), s.getNombreSeccion(), s.getPeriodoAcademico(), s.getNumeroCiclo(), s.getTipo().name(),
                s.getCarrera() != null ? s.getCarrera().getNombre() : null);
    }
}
