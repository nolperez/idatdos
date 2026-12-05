package pe.edu.idat.academico.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import pe.edu.idat.academico.model.TipoRol;

/** Datos del usuario que viajan dentro del JWT y quedan disponibles durante la petición. */
public record UsuarioAutenticado(Integer id, String email, TipoRol rol, String nombre) {

    /** Usuario de la petición actual (lo coloca JwtAuthFilter en el contexto de seguridad). */
    public static UsuarioAutenticado actual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (UsuarioAutenticado) auth.getPrincipal();
    }

    public boolean es(TipoRol otroRol) {
        return rol == otroRol;
    }
}
