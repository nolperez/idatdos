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
import java.time.LocalDateTime;

/**
 * Tabla asignacion_curso: docente a cargo de un curso.
 * Solo una asignación activa por curso (índice único en la base); al reasignar,
 * la anterior queda con estado = 0 como historial.
 */
@Entity
@Table(name = "asignacion_curso")
public class AsignacionCurso {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_asignacion")
    private Integer idAsignacion;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_docente")
    private Docente docente;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_curso")
    private Curso curso;

    @Column(name = "estado", nullable = false)
    private boolean estado = true;

    @Column(name = "fecha_asignacion", nullable = false, updatable = false)
    private LocalDateTime fechaAsignacion = LocalDateTime.now();

    protected AsignacionCurso() {
    }

    public AsignacionCurso(Docente docente, Curso curso) {
        this.docente = docente;
        this.curso = curso;
    }

    public Integer getIdAsignacion() { return idAsignacion; }
    public Docente getDocente() { return docente; }
    public Curso getCurso() { return curso; }
    public boolean isEstado() { return estado; }
    public void setEstado(boolean estado) { this.estado = estado; }
    public LocalDateTime getFechaAsignacion() { return fechaAsignacion; }
}
