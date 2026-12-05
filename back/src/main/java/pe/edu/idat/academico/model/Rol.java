package pe.edu.idat.academico.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Tabla rol. Los registros (ADMIN, PROFESOR, ESTUDIANTE) se cargan con el script de datos. */
@Entity
@Table(name = "rol")
public class Rol {

    @Id
    @Column(name = "id_rol")
    private Integer idRol;

    @Column(name = "nombre_rol", nullable = false, length = 50)
    private String nombreRol;

    @Column(name = "descripcion", columnDefinition = "TEXT")
    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    private String descripcion;

    protected Rol() {
    }

    public TipoRol getTipo() {
        return TipoRol.valueOf(nombreRol);
    }

    public Integer getIdRol() { return idRol; }
    public String getNombreRol() { return nombreRol; }
    public String getDescripcion() { return descripcion; }
}
