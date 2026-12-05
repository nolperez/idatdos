package pe.edu.idat.academico.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/**
 * Registro público: solo crea cuentas de alumno (el rol no se recibe, lo fija la API).
 * Los docentes y administradores los crea el administrador.
 */
public record RegistroRequest(
        @NotBlank(message = "El DNI es obligatorio") @Pattern(regexp = "^[0-9]{8}$", message = "El DNI debe tener 8 dígitos") String dni,
        @NotBlank(message = "El nombre es obligatorio") @Size(max = 100, message = "Máximo 100 caracteres en el nombre") String nombre,
        @NotBlank(message = "El apellido es obligatorio") @Size(max = 100, message = "Máximo 100 caracteres en el apellido") String apellido,
        @NotBlank(message = "El email es obligatorio") @Email(message = "El email no es válido") @Size(max = 150) String email,
        @NotBlank(message = "La contraseña es obligatoria") @Size(min = 6, message = "La contraseña debe tener al menos 6 caracteres") String password,
        @NotNull(message = "Debe elegir su carrera") Integer carreraId,
        @Size(max = 20, message = "El teléfono admite máximo 20 caracteres") String telefono,
        @Past(message = "La fecha de nacimiento debe ser anterior a hoy") LocalDate fechaNacimiento) {
}
