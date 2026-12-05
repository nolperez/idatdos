package pe.edu.idat.academico.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.idat.academico.dto.SeccionRequest;
import pe.edu.idat.academico.dto.SeccionResponse;
import pe.edu.idat.academico.exception.ApiException;
import pe.edu.idat.academico.model.Carrera;
import pe.edu.idat.academico.model.Seccion;
import pe.edu.idat.academico.repository.CursoRepository;
import pe.edu.idat.academico.repository.MatriculaRepository;
import pe.edu.idat.academico.repository.SeccionRepository;

/** Secciones: ciclos (1 a 8) de una carrera por periodo, o grupos de refuerzo fuera de los ciclos. */
@Service
public class SeccionService {

    private final SeccionRepository secciones;
    private final CursoRepository cursos;
    private final MatriculaRepository matriculas;
    private final CarreraService carreraService;

    public SeccionService(SeccionRepository secciones, CursoRepository cursos, MatriculaRepository matriculas,
                          CarreraService carreraService) {
        this.secciones = secciones;
        this.cursos = cursos;
        this.matriculas = matriculas;
        this.carreraService = carreraService;
    }

    @Transactional(readOnly = true)
    public List<SeccionResponse> listar() {
        return secciones.findAllByOrderByPeriodoAcademicoDescNombreSeccion().stream().map(this::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public SeccionResponse obtener(Integer id) {
        return aRespuesta(buscar(id));
    }

    @Transactional
    public SeccionResponse crear(SeccionRequest datos) {
        if (secciones.existsByNombreSeccionIgnoreCaseAndPeriodoAcademico(datos.nombre().trim(), datos.periodo())) {
            throw ApiException.conflicto("Ya existe una sección con ese nombre en el periodo " + datos.periodo());
        }
        Seccion seccion = new Seccion(datos.nombre().trim().toUpperCase(), datos.periodo(), Seccion.Tipo.valueOf(datos.tipo()),
                datos.capacidadMaxima());
        aplicar(seccion, datos);
        return aRespuesta(secciones.save(seccion));
    }

    @Transactional
    public SeccionResponse actualizar(Integer id, SeccionRequest datos) {
        Seccion seccion = buscar(id);
        if (secciones.existsByNombreSeccionIgnoreCaseAndPeriodoAcademicoAndIdSeccionNot(datos.nombre().trim(), datos.periodo(), id)) {
            throw ApiException.conflicto("Ya existe una sección con ese nombre en el periodo " + datos.periodo());
        }
        long matriculados = matriculas.countBySeccionIdSeccionAndEstadoTrue(id);
        if (datos.capacidadMaxima() < matriculados) {
            throw ApiException.solicitudInvalida("La capacidad no puede ser menor a los " + matriculados + " alumnos matriculados");
        }
        Seccion.Tipo nuevoTipo = Seccion.Tipo.valueOf(datos.tipo());
        if (nuevoTipo != seccion.getTipo() && cursos.countBySeccionIdSeccionAndEstadoTrue(id) > 0) {
            throw ApiException.conflicto("La sección ya tiene cursos; no puede cambiar de tipo");
        }
        seccion.setNombreSeccion(datos.nombre().trim().toUpperCase());
        seccion.setPeriodoAcademico(datos.periodo());
        seccion.setTipo(nuevoTipo);
        seccion.setCapacidadMaxima(datos.capacidadMaxima());
        aplicar(seccion, datos);
        return aRespuesta(seccion);
    }

    @Transactional
    public void desactivar(Integer id) {
        buscar(id).setEstado(false);
    }

    @Transactional
    public SeccionResponse reactivar(Integer id) {
        Seccion seccion = buscar(id);
        seccion.setEstado(true);
        return aRespuesta(seccion);
    }

    Seccion buscar(Integer id) {
        return secciones.findById(id).orElseThrow(() -> ApiException.noEncontrado("Sección no encontrada"));
    }

    // Una sección regular exige carrera y ciclo; una de refuerzo no tiene ninguno de los dos
    private void aplicar(Seccion seccion, SeccionRequest datos) {
        if (seccion.esRefuerzo()) {
            seccion.setCarrera(null);
            seccion.setNumeroCiclo(null);
        } else {
            if (datos.carreraId() == null || datos.numeroCiclo() == null) {
                throw ApiException.solicitudInvalida("Una sección regular debe indicar la carrera y el ciclo (1 a 8)");
            }
            Carrera carrera = carreraService.buscar(datos.carreraId());
            if (!carrera.isEstado()) throw ApiException.solicitudInvalida("La carrera está inactiva");
            seccion.setCarrera(carrera);
            seccion.setNumeroCiclo(datos.numeroCiclo());
        }
        seccion.setEstado(datos.activo() == null || datos.activo());
    }

    SeccionResponse aRespuesta(Seccion s) {
        return new SeccionResponse(s.getIdSeccion(), s.getNombreSeccion(), s.getPeriodoAcademico(), s.getTipo().name(),
                s.getNumeroCiclo(), s.getCarrera() != null ? s.getCarrera().getIdCarrera() : null,
                s.getCarrera() != null ? s.getCarrera().getNombre() : null, s.getCapacidadMaxima(), s.isEstado(),
                cursos.countBySeccionIdSeccionAndEstadoTrue(s.getIdSeccion()),
                matriculas.countBySeccionIdSeccionAndEstadoTrue(s.getIdSeccion()));
    }
}
