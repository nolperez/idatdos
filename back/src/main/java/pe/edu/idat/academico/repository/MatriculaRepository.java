package pe.edu.idat.academico.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.Matricula;

public interface MatriculaRepository extends JpaRepository<Matricula, Integer> {

    List<Matricula> findBySeccionIdSeccionOrderByAlumnoUsuarioApellido(Integer idSeccion);

    List<Matricula> findBySeccionIdSeccionAndEstadoTrue(Integer idSeccion);

    List<Matricula> findByAlumnoIdAlumnoAndEstadoTrue(Integer idAlumno);

    long countBySeccionIdSeccionAndEstadoTrue(Integer idSeccion);

    Optional<Matricula> findByAlumnoIdAlumnoAndSeccionIdSeccion(Integer idAlumno, Integer idSeccion);

    boolean existsByAlumnoIdAlumno(Integer idAlumno);
}
