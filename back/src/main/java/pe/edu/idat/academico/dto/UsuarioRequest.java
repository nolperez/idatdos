package pe.edu.idat.academico.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Datos para crear o actualizar un usuario. Al actualizar, la contraseña es opcional. */
public record UsuarioRequest(
        @NotBlank(message = "El DNI es obligatorio") @Pattern(regexp = "^[0-9]{8}$", message = "El DNI debe tener 8 dígitos") String dni,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 100, message = "Máximo 100 caracteres en el nombre") String nombre,
        @NotBlank(message = "El apellido es obligatorio") @Size(max = 100, message = "Máximo 100 caracteres en el apellido") String apellido,
        @NotBlank(message = "El email es obligatorio") @Email(message = "El email no es válido") @Size(max = 150) String email,
        @NotBlank(message = "El rol es obligatorio")
        @Pattern(regexp = "admin|profesor|estudiante", message = "El rol debe ser: admin, profesor o estudiante") String rol,
        Boolean activo,
        @Size(min = 6, message = "La contraseña debe tener al menos 6 caracteres") String password,
        @Valid PerfilDocenteRequest docente,
        @Valid PerfilAlumnoRequest alumno) {

    public boolean estaActivo() {
        return activo == null || activo;
    }
}
