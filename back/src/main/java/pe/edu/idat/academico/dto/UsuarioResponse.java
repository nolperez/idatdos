package pe.edu.idat.academico.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Usuario con su perfil de docente o de alumno, según el rol. Nunca incluye el hash de la contraseña. */
public record UsuarioResponse(
        Integer id,
        String dni,
        String nombre,
        String apellido,
        String email,
        String rol,
        boolean activo,
        LocalDateTime fechaCreacion,
        PerfilDocente docente,
        PerfilAlumno alumno) {

    public record PerfilDocente(Integer idDocente, String especialidad, String gradoAcademico, String telefono) {
    }

    public record PerfilAlumno(Integer idAlumno, Integer carreraId, String carreraNombre, String dniApoderado,
                               String telefono, LocalDate fechaNacimiento) {
    }
}
