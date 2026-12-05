package pe.edu.idat.academico.dto;

/**
 * Elemento simple para listas desplegables (docentes, alumnos).
 * grupoId: en alumnos, el id de su carrera (para filtrar por sección); en docentes, null.
 */
public record OpcionResponse(Integer id, String nombre, String detalle, Integer grupoId) {
}
