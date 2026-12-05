package pe.edu.idat.academico.security;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

/** Respuestas JSON para los errores que ocurren antes de llegar a los controladores. */
@Component
public class RespuestasSeguridad {

    /** 401: falta el token, venció o es inválido. */
    public AuthenticationEntryPoint noAutenticado() {
        return (request, response, ex) -> {
            Object motivo = request.getAttribute(JwtAuthFilter.ATRIBUTO_ERROR);
            escribir(response, HttpServletResponse.SC_UNAUTHORIZED, motivo != null ? motivo.toString() : "Token no proporcionado");
        };
    }

    /** 403: el rol no tiene permiso. */
    public AccessDeniedHandler accesoDenegado() {
        return (request, response, ex) ->
                escribir(response, HttpServletResponse.SC_FORBIDDEN, "No tiene permisos para realizar esta operación");
    }

    private void escribir(HttpServletResponse response, int estado, String mensaje) throws IOException {
        response.setStatus(estado);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"mensaje\":\"" + mensaje + "\"}");
    }
}
