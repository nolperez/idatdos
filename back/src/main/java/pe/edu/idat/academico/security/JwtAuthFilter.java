package pe.edu.idat.academico.security;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Lee "Authorization: Bearer <token>" en cada petición.
 * Si el token es válido, registra al usuario y su rol (ROLE_ADMIN, ROLE_PROFESOR, ROLE_ESTUDIANTE).
 * Si es inválido o venció, guarda el motivo para que RestAuthEntryPoint responda 401.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    public static final String ATRIBUTO_ERROR = "jwt.error";

    private final JwtService jwtService;

    public JwtAuthFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String cabecera = request.getHeader("Authorization");

        if (cabecera != null && cabecera.startsWith("Bearer ")) {
            try {
                UsuarioAutenticado usuario = jwtService.validar(cabecera.substring(7));
                var permisos = List.of(new SimpleGrantedAuthority("ROLE_" + usuario.rol().name()));
                SecurityContextHolder.getContext()
                        .setAuthentication(new UsernamePasswordAuthenticationToken(usuario, null, permisos));
            } catch (ExpiredJwtException ex) {
                request.setAttribute(ATRIBUTO_ERROR, "Token vencido");
            } catch (JwtException | IllegalArgumentException ex) {
                request.setAttribute(ATRIBUTO_ERROR, "Token inválido");
            }
        }

        chain.doFilter(request, response);
    }
}
