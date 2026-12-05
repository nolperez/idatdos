package pe.edu.idat.academico.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Tabla carrera [extensión del diagrama]: cada carrera tiene 8 ciclos. */
@Entity
@Table(name = "carrera")
public class Carrera {

    public static final int CICLOS = 8;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_carrera")
    private Integer idCarrera;

    @Column(name = "codigo", nullable = false, length = 10)
    private String codigo;

    @Column(name = "nombre", nullable = false, length = 150)
    private String nombre;

    @Column(name = "descripcion", columnDefinition = "TEXT")
    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    private String descripcion;

    /** Créditos que el alumno debe aprobar para obtener su título. */
    @Column(name = "creditos_requeridos", nullable = false)
    private Integer creditosRequeridos;

    @Column(name = "estado", nullable = false)
    private boolean estado = true;

    protected Carrera() {
    }

    public Carrera(String codigo, String nombre, String descripcion, Integer creditosRequeridos) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.creditosRequeridos = creditosRequeridos;
    }

    public Integer getIdCarrera() { return idCarrera; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public Integer getCreditosRequeridos() { return creditosRequeridos; }
    public void setCreditosRequeridos(Integer creditosRequeridos) { this.creditosRequeridos = creditosRequeridos; }
    public boolean isEstado() { return estado; }
    public void setEstado(boolean estado) { this.estado = estado; }
}
