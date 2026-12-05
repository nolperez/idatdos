package pe.edu.idat.academico.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.Seccion;

public interface SeccionRepository extends JpaRepository<Seccion, Integer> {

    boolean existsByNombreSeccionIgnoreCaseAndPeriodoAcademico(String nombreSeccion, String periodoAcademico);

    boolean existsByNombreSeccionIgnoreCaseAndPeriodoAcademicoAndIdSeccionNot(String nombreSeccion, String periodoAcademico, Integer idSeccion);

    List<Seccion> findAllByOrderByPeriodoAcademicoDescNombreSeccion();
}
