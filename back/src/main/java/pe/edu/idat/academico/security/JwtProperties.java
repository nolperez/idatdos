package pe.edu.idat.academico.security;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Propiedades app.jwt.* de application.properties */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secreto, Duration expiracion) {
}
