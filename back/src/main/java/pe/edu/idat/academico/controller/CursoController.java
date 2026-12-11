package pe.edu.idat.academico.controller;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.idat.academico.dto.*;
import pe.edu.idat.academico.model.TipoRol;
import pe.edu.idat.academico.security.UsuarioAutenticado;
import pe.edu.idat.academico.service.*;

/** Cursos: el administrador ve y gestiona todos; el docente ve sus cursos asignados y el alumno los que lleva. */
@RestController
@RequestMapping("/api/cursos")
public class CursoController {

    private final CursoService cursoService;
    private final NotaService notaService;

    public CursoController(CursoService cursoService, NotaService notaService) {
        this.cursoService = cursoService;
        this.notaService = notaService;
    }

    @GetMapping
    public List<CursoResponse> listar(@RequestParam(required = false) Integer seccionId) {
        return cursoService.listar(UsuarioAutenticado.actual(), seccionId);
    }

    @GetMapping("/{id}")
    public CursoResponse obtener(@PathVariable Integer id) {
        return cursoService.obtener(id, UsuarioAutenticado.actual());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public CursoResponse crear(@Valid @RequestBody CursoRequest datos) {
        return cursoService.crear(datos);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public CursoResponse actualizar(@PathVariable Integer id, @Valid @RequestBody CursoRequest datos) {
        return cursoService.actualizar(id, datos);
    }

    /** No borra: desactiva el curso (estado = 0). */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desactivar(@PathVariable Integer id) {
        cursoService.desactivar(id);
    }

    @PatchMapping("/{id}/reactivar")
    @PreAuthorize("hasRole('ADMIN')")
    public CursoResponse reactivar(@PathVariable Integer id) {
        return cursoService.reactivar(id);
    }

    /** Alumnos del curso con sus notas: admin o el docente asignado. */
    @GetMapping("/{id}/notas")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROFESOR')")
    public List<NotasAlumnoResponse> notas(@PathVariable Integer id) {
        return notaService.listarPorCurso(id);
    }

    /** Registrar una nota (Parcial o Final): admin o el docente asignado. */
    @PostMapping("/{id}/notas")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROFESOR')")
    @ResponseStatus(HttpStatus.CREATED)
    public NotaResponse registrarNota(@PathVariable Integer id, @Valid @RequestBody NotaRequest datos) {
        return notaService.crear(id, datos);
    }

}
