package pe.edu.idat.academico.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;
import pe.edu.idat.academico.model.TipoRol;
import pe.edu.idat.academico.model.Usuario;

/** Genera y valida los JWT firmados con HS256. */
@Service
public class JwtService {

    private final SecretKey clave;
    private final long duracionMs;

    public JwtService(JwtProperties propiedades) {
        this.clave = Keys.hmacShaKeyFor(propiedades.secreto().getBytes(StandardCharsets.UTF_8));
        this.duracionMs = propiedades.expiracion().toMillis();
    }

    public record TokenGenerado(String token, long expiraEn) {
    }

    public TokenGenerado generar(Usuario usuario) {
        long ahora = System.currentTimeMillis();
        long expiraEn = ahora + duracionMs;
        String token = Jwts.builder()
                .subject(usuario.getEmail())
                .claim("id", usuario.getIdUsuario())
                .claim("rol", usuario.getTipoRol().getValor())
                .claim("nombre", usuario.getNombre())
                .issuedAt(new Date(ahora))
                .expiration(new Date(expiraEn))
                .signWith(clave)
                .compact();
        return new TokenGenerado(token, expiraEn);
    }

    /**
     * Verifica la firma y la fecha de expiración.
     * Lanza ExpiredJwtException si venció o JwtException si fue alterado o está mal formado.
     */
    public UsuarioAutenticado validar(String token) throws JwtException {
        Claims claims = Jwts.parser().verifyWith(clave).build().parseSignedClaims(token).getPayload();
        return new UsuarioAutenticado(
                ((Number) claims.get("id")).intValue(),
                claims.getSubject(),
                TipoRol.desde(claims.get("rol", String.class)),
                claims.get("nombre", String.class));
    }
}
