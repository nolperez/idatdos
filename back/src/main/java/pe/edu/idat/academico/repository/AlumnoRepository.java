package pe.edu.idat.academico.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.Alumno;

public interface AlumnoRepository extends JpaRepository<Alumno, Integer> {

    Optional<Alumno> findByUsuarioIdUsuario(Integer idUsuario);

    List<Alumno> findByUsuarioEstadoTrueOrderByUsuarioApellido();
}
