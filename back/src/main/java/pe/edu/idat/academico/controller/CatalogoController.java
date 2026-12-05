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

/** Listas para los formularios del administrador. */
@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('ADMIN')")
public class CatalogoController {

    private final UsuarioService usuarioService;

    public CatalogoController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    /** Docentes activos (para asignar cursos). */
    @GetMapping("/docentes")
    public List<OpcionResponse> docentes() {
        return usuarioService.docentesActivos();
    }

    /** Alumnos activos (para matricular). */
    @GetMapping("/alumnos")
    public List<OpcionResponse> alumnos() {
        return usuarioService.alumnosActivos();
    }
}
