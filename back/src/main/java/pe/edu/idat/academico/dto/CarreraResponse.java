package pe.edu.idat.academico.dto;

public record CarreraResponse(Integer id, String codigo, String nombre, String descripcion,
                              Integer creditosRequeridos, boolean activo) {
}
