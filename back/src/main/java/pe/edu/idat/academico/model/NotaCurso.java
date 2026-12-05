package pe.edu.idat.academico.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Tabla nota_curso: una fila por evaluación. Cada alumno tiene como máximo 2 notas por curso
 * (Parcial y Final), garantizado por un índice único y un CHECK en la base.
 */
@Entity
@Table(name = "nota_curso")
public class NotaCurso {

    public static final String PARCIAL = "Parcial";
    public static final String FINAL = "Final";
    public static final BigDecimal PONDERACION_DEFECTO = new BigDecimal("50.00");

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_nota")
    private Integer idNota;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_curso")
    private Curso curso;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_alumno")
    private Alumno alumno;

    @Column(name = "nombre_evaluacion", nullable = false, length = 100)
    private String nombreEvaluacion;

    @Column(name = "calificacion", nullable = false, precision = 5, scale = 2)
    private BigDecimal calificacion;

    @Column(name = "ponderacion", nullable = false, precision = 5, scale = 2)
    private BigDecimal ponderacion = PONDERACION_DEFECTO;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro = LocalDateTime.now();

    /** [extensión] Eliminar una nota la desactiva (estado = 0). */
    @Column(name = "estado", nullable = false)
    private boolean estado = true;

    protected NotaCurso() {
    }

    public NotaCurso(Curso curso, Alumno alumno, String nombreEvaluacion, BigDecimal calificacion) {
        this.curso = curso;
        this.alumno = alumno;
        this.nombreEvaluacion = nombreEvaluacion;
        this.calificacion = calificacion;
    }

    /** Cambia la calificación (también reactiva una nota eliminada) y actualiza la fecha de registro. */
    public void registrar(BigDecimal nuevaCalificacion) {
        this.calificacion = nuevaCalificacion;
        this.estado = true;
        this.fechaRegistro = LocalDateTime.now();
    }

    public Integer getIdNota() { return idNota; }
    public Curso getCurso() { return curso; }
    public Alumno getAlumno() { return alumno; }
    public String getNombreEvaluacion() { return nombreEvaluacion; }
    public BigDecimal getCalificacion() { return calificacion; }
    public BigDecimal getPonderacion() { return ponderacion; }
    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public boolean isEstado() { return estado; }
    public void setEstado(boolean estado) { this.estado = estado; }
}
