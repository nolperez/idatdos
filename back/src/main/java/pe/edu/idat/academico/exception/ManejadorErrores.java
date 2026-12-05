package pe.edu.idat.academico.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import pe.edu.idat.academico.dto.MensajeResponse;

/** Convierte las excepciones en respuestas JSON { mensaje } con su código HTTP. */
@RestControllerAdvice
public class ManejadorErrores {

    private static final Logger log = LoggerFactory.getLogger(ManejadorErrores.class);

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<MensajeResponse> negocio(ApiException ex) {
        return responder(ex.getEstado(), ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<MensajeResponse> validacion(MethodArgumentNotValidException ex) {
        String mensaje = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(error -> error.getDefaultMessage())
                .orElse("Datos inválidos");
        return responder(HttpStatus.BAD_REQUEST, mensaje);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<MensajeResponse> formato(Exception ex) {
        return responder(HttpStatus.BAD_REQUEST, "El formato de la petición no es válido");
    }

    // Lanzada por @PreAuthorize o por las reglas de propiedad (profesor que no dicta el curso)
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<MensajeResponse> accesoDenegado(AccessDeniedException ex) {
        return responder(HttpStatus.FORBIDDEN, "No tiene permisos para realizar esta operación");
    }

    // Restricciones de la base de datos (índices únicos, CHECK y el trigger de 5 cursos)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<MensajeResponse> integridad(DataIntegrityViolationException ex) {
        String detalle = String.valueOf(ex.getMostSpecificCause().getMessage());
        if (detalle.contains("5 cursos")) {
            return responder(HttpStatus.BAD_REQUEST, "Una sección regular admite como máximo 5 cursos activos");
        }
        if (detalle.contains("uq_asignacion_activa")) {
            return responder(HttpStatus.CONFLICT, "El curso ya tiene un docente activo");
        }
        log.warn("Restricción de base de datos: {}", detalle);
        return responder(HttpStatus.CONFLICT, "La operación no cumple las reglas de la base de datos");
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<MensajeResponse> rutaInexistente(NoResourceFoundException ex) {
        return responder(HttpStatus.NOT_FOUND, "Recurso no encontrado");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<MensajeResponse> inesperado(Exception ex) {
        log.error("Error no controlado", ex);
        return responder(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno del servidor");
    }

    private ResponseEntity<MensajeResponse> responder(HttpStatus estado, String mensaje) {
        return ResponseEntity.status(estado).body(new MensajeResponse(mensaje));
    }
}
