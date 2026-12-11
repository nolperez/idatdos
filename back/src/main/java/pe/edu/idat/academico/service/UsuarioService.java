package pe.edu.idat.academico.service;

import java.util.List;
import java.util.Optional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.idat.academico.dto.OpcionResponse;
import pe.edu.idat.academico.dto.PerfilAlumnoRequest;
import pe.edu.idat.academico.dto.PerfilDocenteRequest;
import pe.edu.idat.academico.dto.RegistroRequest;
import pe.edu.idat.academico.dto.UsuarioRequest;
import pe.edu.idat.academico.dto.UsuarioResponse;
import pe.edu.idat.academico.exception.ApiException;
import pe.edu.idat.academico.model.Alumno;
import pe.edu.idat.academico.model.Carrera;
import pe.edu.idat.academico.model.Docente;
import pe.edu.idat.academico.model.Rol;
import pe.edu.idat.academico.model.TipoRol;
import pe.edu.idat.academico.model.Usuario;
import pe.edu.idat.academico.repository.AlumnoRepository;
import pe.edu.idat.academico.repository.AsignacionCursoRepository;
import pe.edu.idat.academico.repository.CarreraRepository;
import pe.edu.idat.academico.repository.DocenteRepository;
import pe.edu.idat.academico.repository.MatriculaRepository;
import pe.edu.idat.academico.repository.RolRepository;
import pe.edu.idat.academico.repository.UsuarioRepository;
import pe.edu.idat.academico.security.UsuarioAutenticado;

/**
 * Usuarios y sus perfiles. Al crear un usuario con rol profesor se crea su fila en docente;
 * con rol estudiante, su fila en alumno. Nada se elimina: desactivar pone estado = 0.
 */
@Service
public class UsuarioService {

    private final UsuarioRepository usuarios;
    private final RolRepository roles;
    private final DocenteRepository docentes;
    private final AlumnoRepository alumnos;
    private final CarreraRepository carreras;
    private final AsignacionCursoRepository asignaciones;
    private final MatriculaRepository matriculas;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarios, RolRepository roles, DocenteRepository docentes,
                          AlumnoRepository alumnos, CarreraRepository carreras, AsignacionCursoRepository asignaciones,
                          MatriculaRepository matriculas, PasswordEncoder passwordEncoder) {
        this.usuarios = usuarios;
        this.roles = roles;
        this.docentes = docentes;
        this.alumnos = alumnos;
        this.carreras = carreras;
        this.asignaciones = asignaciones;
        this.matriculas = matriculas;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar(String rol) {
        List<Usuario> lista = rol == null
                ? usuarios.findAllByOrderByApellido()
                : usuarios.findByRolNombreRolOrderByApellido(TipoRol.desde(rol).name());
        return lista.stream().map(this::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Integer id) {
        return aRespuesta(buscar(id));
    }

    /** Docentes activos para asignarlos a un curso. */
    @Transactional(readOnly = true)
    public List<OpcionResponse> docentesActivos() {
        return docentes.findByUsuarioEstadoTrueOrderByUsuarioApellido().stream()
                .map(d -> new OpcionResponse(d.getIdDocente(), d.getUsuario().getNombreCompleto(),
                        // especialidad y email: el formulario de cursos busca también por estos datos
                        (d.getEspecialidad() != null ? d.getEspecialidad() + " · " : "") + d.getUsuario().getEmail(), null))
                .toList();
    }

    /** Alumnos activos para matricularlos en una sección. */
    @Transactional(readOnly = true)
    public List<OpcionResponse> alumnosActivos() {
        return alumnos.findByUsuarioEstadoTrueOrderByUsuarioApellido().stream()
                .map(a -> new OpcionResponse(a.getIdAlumno(), a.getUsuario().getNombreCompleto(),
                        a.getCarrera().getCodigo() + " · " + a.getUsuario().getEmail(), a.getCarrera().getIdCarrera()))
                .toList();
    }

    @Transactional
    public UsuarioResponse crear(UsuarioRequest datos) {
        if (datos.password() == null) {
            throw ApiException.solicitudInvalida("La contraseña es obligatoria");
        }
        validarUnicos(datos, null);
        TipoRol tipo = TipoRol.desde(datos.rol());
        Usuario usuario = usuarios.save(new Usuario(datos.dni(), datos.nombre().trim(), datos.apellido().trim(),
                datos.email().trim().toLowerCase(), passwordEncoder.encode(datos.password()), buscarRol(tipo), datos.estaActivo()));
        crearPerfil(usuario, tipo, datos);
        return aRespuesta(usuario);
    }

    /** Registro público: siempre crea un alumno activo; el rol no lo elige quien se registra. */
    @Transactional
    public Usuario registrarAlumno(RegistroRequest datos) {
        UsuarioRequest solicitud = new UsuarioRequest(datos.dni(), datos.nombre(), datos.apellido(), datos.email(),
                TipoRol.ESTUDIANTE.getValor(), true, datos.password(), null,
                new PerfilAlumnoRequest(datos.carreraId(), null, datos.telefono(), datos.fechaNacimiento()));
        return buscar(crear(solicitud).id());
    }

    @Transactional
    public UsuarioResponse actualizar(Integer id, UsuarioRequest datos) {
        Usuario usuario = buscar(id);
        TipoRol nuevoRol = TipoRol.desde(datos.rol());
        validarUnicos(datos, id);

        // El administrador no puede quitarse su propio acceso
        if (id.equals(UsuarioAutenticado.actual().id()) && (nuevoRol != TipoRol.ADMIN || !datos.estaActivo())) {
            throw ApiException.solicitudInvalida("No puede cambiar su propio rol ni desactivar su propia cuenta");
        }
        if (usuario.getTipoRol() != nuevoRol) {
            cambiarRol(usuario, nuevoRol, datos);
        } else {
            actualizarPerfil(usuario, nuevoRol, datos);
        }

        usuario.setDni(datos.dni());
        usuario.setNombre(datos.nombre().trim());
        usuario.setApellido(datos.apellido().trim());
        usuario.setEmail(datos.email().trim().toLowerCase());
        usuario.setEstado(datos.estaActivo());
        if (datos.password() != null && !datos.password().isBlank()) {
            usuario.setPasswordHash(passwordEncoder.encode(datos.password()));
        }
        return aRespuesta(usuario);
    }

    /** "Eliminar" desactiva la cuenta: el usuario deja de poder iniciar sesión, pero sus datos se conservan. */
    @Transactional
    public void desactivar(Integer id) {
        if (id.equals(UsuarioAutenticado.actual().id())) {
            throw ApiException.solicitudInvalida("No puede desactivar su propia cuenta");
        }
        buscar(id).setEstado(false);
    }

    @Transactional
    public UsuarioResponse reactivar(Integer id) {
        Usuario usuario = buscar(id);
        usuario.setEstado(true);
        return aRespuesta(usuario);
    }

    public UsuarioResponse aRespuesta(Usuario u) {
        UsuarioResponse.PerfilDocente perfilDocente = docentes.findByUsuarioIdUsuario(u.getIdUsuario())
                .map(d -> new UsuarioResponse.PerfilDocente(d.getIdDocente(), d.getEspecialidad(), d.getGradoAcademico(), d.getTelefono()))
                .orElse(null);
        UsuarioResponse.PerfilAlumno perfilAlumno = alumnos.findByUsuarioIdUsuario(u.getIdUsuario())
                .map(a -> new UsuarioResponse.PerfilAlumno(a.getIdAlumno(), a.getCarrera().getIdCarrera(), a.getCarrera().getNombre(),
                        a.getDniApoderado(), a.getTelefono(), a.getFechaNacimiento()))
                .orElse(null);
        return new UsuarioResponse(u.getIdUsuario(), u.getDni(), u.getNombre(), u.getApellido(), u.getEmail(),
                u.getTipoRol().getValor(), u.isEstado(), u.getFechaCreacion(), perfilDocente, perfilAlumno);
    }

    // Un perfil con historial (cursos asignados o matrículas) impide cambiar de rol
    private void cambiarRol(Usuario usuario, TipoRol nuevoRol, UsuarioRequest datos) {
        Optional<Docente> docente = docentes.findByUsuarioIdUsuario(usuario.getIdUsuario());
        Optional<Alumno> alumno = alumnos.findByUsuarioIdUsuario(usuario.getIdUsuario());
        if (docente.isPresent() && asignaciones.existsByDocenteIdDocente(docente.get().getIdDocente())) {
            throw ApiException.conflicto("El docente tiene cursos asignados; no puede cambiar de rol");
        }
        if (alumno.isPresent() && matriculas.existsByAlumnoIdAlumno(alumno.get().getIdAlumno())) {
            throw ApiException.conflicto("El alumno tiene matrículas; no puede cambiar de rol");
        }
        // El perfil anterior no tiene historial, así que se puede quitar sin perder información
        docente.ifPresent(docentes::delete);
        alumno.ifPresent(alumnos::delete);
        docentes.flush();
        usuario.setRol(buscarRol(nuevoRol));
        crearPerfil(usuario, nuevoRol, datos);
    }

    private void crearPerfil(Usuario usuario, TipoRol tipo, UsuarioRequest datos) {
        if (tipo == TipoRol.PROFESOR) {
            Docente docente = new Docente(usuario);
            aplicarDocente(docente, datos.docente());
            docentes.save(docente);
        } else if (tipo == TipoRol.ESTUDIANTE) {
            PerfilAlumnoRequest perfil = exigirPerfilAlumno(datos);
            Alumno alumno = new Alumno(usuario, buscarCarrera(perfil.carreraId()));
            aplicarAlumno(alumno, perfil);
            alumnos.save(alumno);
        }
    }

    private void actualizarPerfil(Usuario usuario, TipoRol tipo, UsuarioRequest datos) {
        if (tipo == TipoRol.PROFESOR) {
            docentes.findByUsuarioIdUsuario(usuario.getIdUsuario()).ifPresent(d -> aplicarDocente(d, datos.docente()));
        } else if (tipo == TipoRol.ESTUDIANTE) {
            PerfilAlumnoRequest perfil = exigirPerfilAlumno(datos);
            alumnos.findByUsuarioIdUsuario(usuario.getIdUsuario()).ifPresent(a -> {
                if (!a.getCarrera().getIdCarrera().equals(perfil.carreraId()) && matriculas.existsByAlumnoIdAlumno(a.getIdAlumno())) {
                    throw ApiException.conflicto("El alumno ya tiene matrículas; no puede cambiar de carrera");
                }
                a.setCarrera(buscarCarrera(perfil.carreraId()));
                aplicarAlumno(a, perfil);
            });
        }
    }

    private void aplicarDocente(Docente docente, PerfilDocenteRequest perfil) {
        if (perfil == null) return;
        docente.setEspecialidad(limpiar(perfil.especialidad()));
        docente.setGradoAcademico(limpiar(perfil.gradoAcademico()));
        docente.setTelefono(limpiar(perfil.telefono()));
    }

    private void aplicarAlumno(Alumno alumno, PerfilAlumnoRequest perfil) {
        alumno.setDniApoderado(limpiar(perfil.dniApoderado()));
        alumno.setTelefono(limpiar(perfil.telefono()));
        alumno.setFechaNacimiento(perfil.fechaNacimiento());
    }

    private PerfilAlumnoRequest exigirPerfilAlumno(UsuarioRequest datos) {
        if (datos.alumno() == null) {
            throw ApiException.solicitudInvalida("Debe indicar la carrera del alumno");
        }
        return datos.alumno();
    }

    private void validarUnicos(UsuarioRequest datos, Integer id) {
        boolean emailUsado = id == null ? usuarios.existsByEmailIgnoreCase(datos.email())
                : usuarios.existsByEmailIgnoreCaseAndIdUsuarioNot(datos.email(), id);
        if (emailUsado) throw ApiException.conflicto("Ya existe un usuario con ese email");
        boolean dniUsado = id == null ? usuarios.existsByDni(datos.dni()) : usuarios.existsByDniAndIdUsuarioNot(datos.dni(), id);
        if (dniUsado) throw ApiException.conflicto("Ya existe un usuario con ese DNI");
    }

    private Carrera buscarCarrera(Integer id) {
        Carrera carrera = carreras.findById(id).orElseThrow(() -> ApiException.solicitudInvalida("La carrera no existe"));
        if (!carrera.isEstado()) throw ApiException.solicitudInvalida("La carrera está inactiva");
        return carrera;
    }

    private Rol buscarRol(TipoRol tipo) {
        return roles.findByNombreRol(tipo.name()).orElseThrow(() -> ApiException.solicitudInvalida("El rol no existe"));
    }

    private Usuario buscar(Integer id) {
        return usuarios.findById(id).orElseThrow(() -> ApiException.noEncontrado("Usuario no encontrado"));
    }

    private String limpiar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
