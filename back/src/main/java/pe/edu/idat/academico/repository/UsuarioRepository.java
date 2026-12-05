package pe.edu.idat.academico.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    Optional<Usuario> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdUsuarioNot(String email, Integer idUsuario);

    boolean existsByDni(String dni);

    boolean existsByDniAndIdUsuarioNot(String dni, Integer idUsuario);

    List<Usuario> findByRolNombreRolOrderByApellido(String nombreRol);

    List<Usuario> findAllByOrderByApellido();
}
