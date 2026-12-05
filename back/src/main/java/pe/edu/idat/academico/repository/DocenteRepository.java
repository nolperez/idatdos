package pe.edu.idat.academico.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.Docente;

public interface DocenteRepository extends JpaRepository<Docente, Integer> {

    Optional<Docente> findByUsuarioIdUsuario(Integer idUsuario);

    List<Docente> findByUsuarioEstadoTrueOrderByUsuarioApellido();
}
