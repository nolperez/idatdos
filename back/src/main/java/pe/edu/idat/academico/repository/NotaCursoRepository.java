package pe.edu.idat.academico.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.NotaCurso;

public interface NotaCursoRepository extends JpaRepository<NotaCurso, Integer> {

    List<NotaCurso> findByCursoIdCursoAndEstadoTrue(Integer idCurso);

    List<NotaCurso> findByAlumnoIdAlumnoAndEstadoTrue(Integer idAlumno);

    Optional<NotaCurso> findByCursoIdCursoAndAlumnoIdAlumnoAndNombreEvaluacion(Integer idCurso, Integer idAlumno, String nombreEvaluacion);
}
