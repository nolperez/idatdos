package pe.edu.idat.academico.service;

import java.util.List;
import java.util.Optional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.idat.academico.dto.NotaActualizarRequest;
import pe.edu.idat.academico.dto.NotaRequest;
import pe.edu.idat.academico.dto.NotaResponse;
import pe.edu.idat.academico.dto.NotasAlumnoResponse;
import pe.edu.idat.academico.exception.ApiException;
import pe.edu.idat.academico.model.Alumno;
import pe.edu.idat.academico.model.Curso;
import pe.edu.idat.academico.model.EstadoCurso;
import pe.edu.idat.academico.model.Matricula;
import pe.edu.idat.academico.model.NotaCurso;
import pe.edu.idat.academico.model.TipoRol;
import pe.edu.idat.academico.repository.NotaCursoRepository;
import pe.edu.idat.academico.security.UsuarioAutenticado;

/**
 * Notas de un curso (tabla nota_curso). El docente con asignación activa crea, consulta,
 * actualiza y elimina (desactiva) notas; el admin solo las consulta.
 * Máximo 2 notas por alumno y curso: Parcial y Final.
 */
@Service
public class NotaService {

    private final NotaCursoRepository notas;
    private final CursoService cursoService;
    private final ReglasAcademicas reglas;

    public NotaService(NotaCursoRepository notas, CursoService cursoService, ReglasAcademicas reglas) {
        this.notas = notas;
        this.cursoService = cursoService;
        this.reglas = reglas;
    }

    /** Alumnos que llevan el curso con su Parcial, Final, promedio y condición. */
    @Transactional(readOnly = true)
    public List<NotasAlumnoResponse> listarPorCurso(Integer cursoId) {
        Curso curso = cursoService.buscar(cursoId);
        validarAcceso(curso, false);
        List<NotaCurso> delCurso = notas.findByCursoIdCursoAndEstadoTrue(cursoId);
        boolean esAdmin = UsuarioAutenticado.actual().es(TipoRol.ADMIN);
        return reglas.matriculasDelCurso(curso, esAdmin).stream()
                .map(m -> {
                    Alumno a = m.getAlumno();
                    ReglasAcademicas.Resultado r = reglas.calcular(delCurso.stream()
                            .filter(n -> n.getAlumno().getIdAlumno().equals(a.getIdAlumno())).toList());
                    return new NotasAlumnoResponse(a.getIdAlumno(), a.getUsuario().getNombreCompleto(), a.getUsuario().getEmail(),
                            m.getTipo().name(), NotaResponse.desde(r.parcial()), NotaResponse.desde(r.notaFinal()),
                            r.promedio(), r.condicion());
                })
                .toList();
    }

    @Transactional
    public NotaResponse crear(Integer cursoId, NotaRequest datos) {
        Curso curso = cursoService.buscar(cursoId);
        validarAcceso(curso, true);
        Matricula matricula = reglas.matriculasDelCurso(curso, false).stream()
                .filter(m -> m.getAlumno().getIdAlumno().equals(datos.alumnoId()))
                .findFirst()
                .orElseThrow(() -> ApiException.solicitudInvalida("El alumno no lleva este curso"));

        Optional<NotaCurso> existente = notas.findByCursoIdCursoAndAlumnoIdAlumnoAndNombreEvaluacion(
                cursoId, datos.alumnoId(), datos.evaluacion());
        if (existente.isPresent() && existente.get().isEstado()) {
            throw ApiException.conflicto("La nota " + datos.evaluacion() + " ya está registrada; use la opción de editar");
        }
        // Una nota eliminada (estado = 0) se reactiva con la nueva calificación
        NotaCurso nota = existente.orElseGet(() ->
                new NotaCurso(curso, matricula.getAlumno(), datos.evaluacion(), datos.calificacion()));
        nota.registrar(datos.calificacion());
        return NotaResponse.desde(notas.save(nota));
    }

    @Transactional
    public NotaResponse actualizar(Integer notaId, NotaActualizarRequest datos) {
        NotaCurso nota = buscarActiva(notaId);
        validarAcceso(nota.getCurso(), true);
        nota.registrar(datos.calificacion());
        return NotaResponse.desde(nota);
    }

    /** Eliminar desactiva la nota (estado = 0); el alumno vuelve a quedar pendiente en esa evaluación. */
    @Transactional
    public void eliminar(Integer notaId) {
        NotaCurso nota = buscarActiva(notaId);
        validarAcceso(nota.getCurso(), true);
        nota.setEstado(false);
    }

    // El admin consulta y califica cualquier curso; el docente solo los que tiene asignados.
    // Para registrar notas el curso debe estar activo y haber iniciado
    private void validarAcceso(Curso curso, boolean escritura) {
        UsuarioAutenticado actual = UsuarioAutenticado.actual();
        boolean esAdmin = actual.es(TipoRol.ADMIN);
        if (esAdmin && !escritura) {
            return;
        }
        boolean esSuDocente = actual.es(TipoRol.PROFESOR) && cursoService.docenteActivo(curso)
                .map(d -> d.getUsuario().getIdUsuario().equals(actual.id()))
                .orElse(false);
        if (!esAdmin && !esSuDocente) {
            throw new AccessDeniedException("El usuario no es el docente asignado a este curso");
        }
        if (!curso.isEstado()) {
            throw esAdmin ? ApiException.solicitudInvalida("Reactive el curso antes de registrar notas")
                    : new AccessDeniedException("El usuario no es el docente asignado a este curso");
        }
        if (escritura && curso.getEstadoProgramacion() == EstadoCurso.PROXIMO) {
            throw ApiException.solicitudInvalida("No se pueden registrar notas antes de que el curso inicie");
        }
    }

    private NotaCurso buscarActiva(Integer id) {
        return notas.findById(id).filter(NotaCurso::isEstado)
                .orElseThrow(() -> ApiException.noEncontrado("Nota no encontrada"));
    }
}
