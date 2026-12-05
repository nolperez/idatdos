package pe.edu.idat.academico.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Tabla seccion: un ciclo (1 a 8) de una carrera en un periodo, con hasta 5 cursos,
 * o un grupo de refuerzo fuera de los ciclos.
 */
@Entity
@Table(name = "seccion")
public class Seccion {

    public enum Tipo { REGULAR, REFUERZO }

    public static final int MAX_CURSOS_REGULAR = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_seccion")
    private Integer idSeccion;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_carrera")
    private Carrera carrera;

    @Column(name = "nombre_seccion", nullable = false, length = 50)
    private String nombreSeccion;

    @Column(name = "periodo_academico", nullable = false, length = 20)
    private String periodoAcademico;

    @Column(name = "numero_ciclo")
    @JdbcTypeCode(SqlTypes.TINYINT)
    private Integer numeroCiclo;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", nullable = false, length = 10)
    private Tipo tipo = Tipo.REGULAR;

    @Column(name = "capacidad_maxima", nullable = false)
    private Integer capacidadMaxima;

    @Column(name = "estado", nullable = false)
    private boolean estado = true;

    protected Seccion() {
    }

    public Seccion(String nombreSeccion, String periodoAcademico, Tipo tipo, Integer capacidadMaxima) {
        this.nombreSeccion = nombreSeccion;
        this.periodoAcademico = periodoAcademico;
        this.tipo = tipo;
        this.capacidadMaxima = capacidadMaxima;
    }

    public boolean esRefuerzo() {
        return tipo == Tipo.REFUERZO;
    }

    public Integer getIdSeccion() { return idSeccion; }
    public Carrera getCarrera() { return carrera; }
    public void setCarrera(Carrera carrera) { this.carrera = carrera; }
    public String getNombreSeccion() { return nombreSeccion; }
    public void setNombreSeccion(String nombreSeccion) { this.nombreSeccion = nombreSeccion; }
    public String getPeriodoAcademico() { return periodoAcademico; }
    public void setPeriodoAcademico(String periodoAcademico) { this.periodoAcademico = periodoAcademico; }
    public Integer getNumeroCiclo() { return numeroCiclo; }
    public void setNumeroCiclo(Integer numeroCiclo) { this.numeroCiclo = numeroCiclo; }
    public Tipo getTipo() { return tipo; }
    public void setTipo(Tipo tipo) { this.tipo = tipo; }
    public Integer getCapacidadMaxima() { return capacidadMaxima; }
    public void setCapacidadMaxima(Integer capacidadMaxima) { this.capacidadMaxima = capacidadMaxima; }
    public boolean isEstado() { return estado; }
    public void setEstado(boolean estado) { this.estado = estado; }
}
