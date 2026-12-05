package pe.edu.idat.academico.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.edu.idat.academico.model.Carrera;

public interface CarreraRepository extends JpaRepository<Carrera, Integer> {

    boolean existsByCodigoIgnoreCase(String codigo);

    boolean existsByCodigoIgnoreCaseAndIdCarreraNot(String codigo, Integer idCarrera);

    List<Carrera> findAllByOrderByNombre();

    List<Carrera> findByEstadoTrueOrderByNombre();
}
