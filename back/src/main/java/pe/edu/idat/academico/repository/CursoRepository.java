package pe.edu.idat.academico.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.Curso;

public interface CursoRepository extends JpaRepository<Curso, Integer> {

    List<Curso> findAllByOrderBySeccionPeriodoAcademicoDescCodigo();

    List<Curso> findBySeccionIdSeccionOrderByCodigo(Integer idSeccion);

    List<Curso> findBySeccionIdSeccionAndEstadoTrueOrderByCodigo(Integer idSeccion);

    long countBySeccionIdSeccionAndEstadoTrue(Integer idSeccion);

    boolean existsBySeccionIdSeccionAndCodigoIgnoreCase(Integer idSeccion, String codigo);

    boolean existsBySeccionIdSeccionAndCodigoIgnoreCaseAndIdCursoNot(Integer idSeccion, String codigo, Integer idCurso);
}
