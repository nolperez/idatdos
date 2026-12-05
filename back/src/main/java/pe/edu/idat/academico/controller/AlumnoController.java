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

/** Vista del estudiante: sus cursos con notas y su avance de créditos (solo lectura). */
@RestController
@RequestMapping("/api/alumno")
@PreAuthorize("hasRole('ESTUDIANTE')")
public class AlumnoController {

    private final AlumnoService alumnoService;

    public AlumnoController(AlumnoService alumnoService) {
        this.alumnoService = alumnoService;
    }

    @GetMapping("/cursos")
    public List<MiCursoResponse> misCursos() {
        return alumnoService.misCursos(UsuarioAutenticado.actual().id());
    }

    @GetMapping("/avance")
    public AvanceResponse avance() {
        return alumnoService.avance(UsuarioAutenticado.actual().id());
    }
}
