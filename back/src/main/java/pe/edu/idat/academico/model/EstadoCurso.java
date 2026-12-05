package pe.edu.idat.academico.model;

/** Estado de programación del curso, calculado con sus fechas (no se guarda). */
public enum EstadoCurso {
    PROXIMO("proximo"),
    ACTIVO("activo"),
    FINALIZADO("finalizado");

    private final String valor;

    EstadoCurso(String valor) {
        this.valor = valor;
    }

    public String getValor() {
        return valor;
    }
}
