package pe.edu.idat.academico.dto;

/** Respuesta del login: el JWT, su fecha de expiración (epoch en ms) y los datos del usuario. */
public record LoginResponse(String token, long expiraEn, UsuarioResponse usuario) {
}
