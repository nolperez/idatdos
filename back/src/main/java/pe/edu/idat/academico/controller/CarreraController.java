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

/** Carreras: todos los roles consultan las activas; solo el administrador gestiona. */
@RestController
@RequestMapping("/api/carreras")
public class CarreraController {

    private final CarreraService carreraService;

    public CarreraController(CarreraService carreraService) {
        this.carreraService = carreraService;
    }

    @GetMapping
    public List<CarreraResponse> listar() {
        return carreraService.listar(UsuarioAutenticado.actual().es(TipoRol.ADMIN));
    }

    @GetMapping("/{id}")
    public CarreraResponse obtener(@PathVariable Integer id) {
        return carreraService.obtener(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public CarreraResponse crear(@Valid @RequestBody CarreraRequest datos) {
        return carreraService.crear(datos);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public CarreraResponse actualizar(@PathVariable Integer id, @Valid @RequestBody CarreraRequest datos) {
        return carreraService.actualizar(id, datos);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desactivar(@PathVariable Integer id) {
        carreraService.desactivar(id);
    }

    @PatchMapping("/{id}/reactivar")
    @PreAuthorize("hasRole('ADMIN')")
    public CarreraResponse reactivar(@PathVariable Integer id) {
        return carreraService.reactivar(id);
    }
}
