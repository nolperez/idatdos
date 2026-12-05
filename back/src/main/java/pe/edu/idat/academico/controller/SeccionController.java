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

/** Secciones (ciclos por periodo y grupos de refuerzo) y sus matrículas: exclusivo del administrador. */
@RestController
@RequestMapping("/api/secciones")
@PreAuthorize("hasRole('ADMIN')")
public class SeccionController {

    private final SeccionService seccionService;
    private final MatriculaService matriculaService;

    public SeccionController(SeccionService seccionService, MatriculaService matriculaService) {
        this.seccionService = seccionService;
        this.matriculaService = matriculaService;
    }

    @GetMapping
    public List<SeccionResponse> listar() {
        return seccionService.listar();
    }

    @GetMapping("/{id}")
    public SeccionResponse obtener(@PathVariable Integer id) {
        return seccionService.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SeccionResponse crear(@Valid @RequestBody SeccionRequest datos) {
        return seccionService.crear(datos);
    }

    @PutMapping("/{id}")
    public SeccionResponse actualizar(@PathVariable Integer id, @Valid @RequestBody SeccionRequest datos) {
        return seccionService.actualizar(id, datos);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desactivar(@PathVariable Integer id) {
        seccionService.desactivar(id);
    }

    @PatchMapping("/{id}/reactivar")
    public SeccionResponse reactivar(@PathVariable Integer id) {
        return seccionService.reactivar(id);
    }

    @GetMapping("/{id}/matriculas")
    public List<MatriculaResponse> matriculas(@PathVariable Integer id) {
        return matriculaService.listarPorSeccion(id);
    }

    /** El tipo (REGULAR, REPITENCIA o REFUERZO) lo determina el servidor. */
    @PostMapping("/{id}/matriculas")
    @ResponseStatus(HttpStatus.CREATED)
    public MatriculaResponse matricular(@PathVariable Integer id, @Valid @RequestBody MatriculaRequest datos) {
        return matriculaService.matricular(id, datos.alumnoId());
    }

    /** Retirar desactiva la matrícula; las notas se conservan. */
    @DeleteMapping("/matriculas/{matriculaId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void retirar(@PathVariable Integer matriculaId) {
        matriculaService.retirar(matriculaId);
    }
}
