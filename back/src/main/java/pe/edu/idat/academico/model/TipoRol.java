package pe.edu.idat.academico.model;

import java.util.Arrays;

/** Valores de rol.nombre_rol. En la API y en el JWT se usan en minúsculas: admin, profesor, estudiante. */
public enum TipoRol {
    ADMIN("admin"),
    PROFESOR("profesor"),
    ESTUDIANTE("estudiante");

    private final String valor;

    TipoRol(String valor) {
        this.valor = valor;
    }

    public String getValor() {
        return valor;
    }

    public static TipoRol desde(String valor) {
        return Arrays.stream(values())
                .filter(rol -> rol.valor.equalsIgnoreCase(valor) || rol.name().equalsIgnoreCase(valor))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Rol no válido: " + valor));
    }
}
