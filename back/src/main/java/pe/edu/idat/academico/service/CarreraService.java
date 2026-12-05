package pe.edu.idat.academico.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.idat.academico.dto.CarreraRequest;
import pe.edu.idat.academico.dto.CarreraResponse;
import pe.edu.idat.academico.exception.ApiException;
import pe.edu.idat.academico.model.Carrera;
import pe.edu.idat.academico.repository.CarreraRepository;

@Service
public class CarreraService {

    private final CarreraRepository carreras;

    public CarreraService(CarreraRepository carreras) {
        this.carreras = carreras;
    }

    @Transactional(readOnly = true)
    public List<CarreraResponse> listar(boolean incluirInactivas) {
        List<Carrera> lista = incluirInactivas ? carreras.findAllByOrderByNombre() : carreras.findByEstadoTrueOrderByNombre();
        return lista.stream().map(this::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public CarreraResponse obtener(Integer id) {
        return aRespuesta(buscar(id));
    }

    @Transactional
    public CarreraResponse crear(CarreraRequest datos) {
        if (carreras.existsByCodigoIgnoreCase(datos.codigo().trim())) {
            throw ApiException.conflicto("Ya existe una carrera con ese código");
        }
        Carrera carrera = new Carrera(datos.codigo().trim().toUpperCase(), datos.nombre().trim(), limpiar(datos.descripcion()),
                datos.creditosRequeridos());
        carrera.setEstado(datos.activo() == null || datos.activo());
        return aRespuesta(carreras.save(carrera));
    }

    @Transactional
    public CarreraResponse actualizar(Integer id, CarreraRequest datos) {
        Carrera carrera = buscar(id);
        if (carreras.existsByCodigoIgnoreCaseAndIdCarreraNot(datos.codigo().trim(), id)) {
            throw ApiException.conflicto("Ya existe una carrera con ese código");
        }
        carrera.setCodigo(datos.codigo().trim().toUpperCase());
        carrera.setNombre(datos.nombre().trim());
        carrera.setDescripcion(limpiar(datos.descripcion()));
        carrera.setCreditosRequeridos(datos.creditosRequeridos());
        carrera.setEstado(datos.activo() == null || datos.activo());
        return aRespuesta(carrera);
    }

    @Transactional
    public void desactivar(Integer id) {
        buscar(id).setEstado(false);
    }

    @Transactional
    public CarreraResponse reactivar(Integer id) {
        Carrera carrera = buscar(id);
        carrera.setEstado(true);
        return aRespuesta(carrera);
    }

    Carrera buscar(Integer id) {
        return carreras.findById(id).orElseThrow(() -> ApiException.noEncontrado("Carrera no encontrada"));
    }

    private CarreraResponse aRespuesta(Carrera c) {
        return new CarreraResponse(c.getIdCarrera(), c.getCodigo(), c.getNombre(), c.getDescripcion(),
                c.getCreditosRequeridos(), c.isEstado());
    }

    private String limpiar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
