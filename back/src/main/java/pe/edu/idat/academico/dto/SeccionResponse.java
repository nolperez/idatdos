package pe.edu.idat.academico.dto;

public record SeccionResponse(
        Integer id,
        String nombre,
        String periodo,
        String tipo,
        Integer numeroCiclo,
        Integer carreraId,
        String carreraNombre,
        Integer capacidadMaxima,
        boolean activo,
        long cursos,
        long matriculados) {
}
