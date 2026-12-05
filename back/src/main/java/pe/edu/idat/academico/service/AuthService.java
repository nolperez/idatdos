package pe.edu.idat.academico.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.idat.academico.dto.LoginRequest;
import pe.edu.idat.academico.dto.LoginResponse;
import pe.edu.idat.academico.dto.RegistroRequest;
import pe.edu.idat.academico.dto.UsuarioResponse;
import pe.edu.idat.academico.exception.ApiException;
import pe.edu.idat.academico.model.Usuario;
import pe.edu.idat.academico.repository.UsuarioRepository;
import pe.edu.idat.academico.security.JwtService;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UsuarioService usuarioService;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder passwordEncoder, JwtService jwtService,
                       UsuarioService usuarioService) {
        this.usuarios = usuarios;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.usuarioService = usuarioService;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest datos) {
        Usuario usuario = usuarios.findByEmailIgnoreCase(datos.email())
                .filter(u -> passwordEncoder.matches(datos.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Credenciales incorrectas"));

        if (!usuario.isEstado()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "El usuario está inactivo");
        }

        return emitirToken(usuario);
    }

    /** Crea la cuenta del alumno y devuelve su token, para que entre sin volver a escribir sus datos. */
    @Transactional
    public LoginResponse registrar(RegistroRequest datos) {
        return emitirToken(usuarioService.registrarAlumno(datos));
    }

    private LoginResponse emitirToken(Usuario usuario) {
        JwtService.TokenGenerado token = jwtService.generar(usuario);
        return new LoginResponse(token.token(), token.expiraEn(), usuarioService.aRespuesta(usuario));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse perfil(Integer id) {
        return usuarioService.obtener(id);
    }
}
