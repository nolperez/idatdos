package pe.edu.idat.academico.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.AsignacionCurso;

public interface AsignacionCursoRepository extends JpaRepository<AsignacionCurso, Integer> {

    Optional<AsignacionCurso> findByCursoIdCursoAndEstadoTrue(Integer idCurso);

    List<AsignacionCurso> findByDocenteIdDocenteAndEstadoTrue(Integer idDocente);

    List<AsignacionCurso> findByEstadoTrue();

    boolean existsByDocenteIdDocente(Integer idDocente);
}
