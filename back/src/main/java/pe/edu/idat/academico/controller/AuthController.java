package pe.edu.idat.academico.controller;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.idat.academico.dto.LoginRequest;
import pe.edu.idat.academico.dto.CarreraResponse;
import pe.edu.idat.academico.dto.LoginResponse;
import pe.edu.idat.academico.dto.RegistroRequest;
import pe.edu.idat.academico.dto.UsuarioResponse;
import pe.edu.idat.academico.security.UsuarioAutenticado;
import pe.edu.idat.academico.service.AuthService;
import pe.edu.idat.academico.service.CarreraService;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;
    private final CarreraService carreraService;

    public AuthController(AuthService authService, CarreraService carreraService) {
        this.authService = authService;
        this.carreraService = carreraService;
    }

    @GetMapping
    public Map<String, String> estado() {
        return Map.of("mensaje", "API de gestión académica en funcionamiento");
    }

    /** Público: recibe credenciales y devuelve el JWT. */
    @PostMapping("/auth/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest datos) {
        return authService.login(datos);
    }

    /** Público: registro de alumnos (docentes y administradores los crea el administrador). */
    @PostMapping("/auth/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public LoginResponse registrar(@Valid @RequestBody RegistroRequest datos) {
        return authService.registrar(datos);
    }

    /** Público: carreras activas para el formulario de registro. */
    @GetMapping("/auth/carreras")
    public List<CarreraResponse> carrerasDisponibles() {
        return carreraService.listar(false);
    }

    /** Datos del usuario dueño del token. */
    @GetMapping("/auth/me")
    public UsuarioResponse perfil() {
        return authService.perfil(UsuarioAutenticado.actual().id());
    }
}
