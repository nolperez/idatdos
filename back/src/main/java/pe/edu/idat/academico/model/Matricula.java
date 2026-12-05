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
import java.time.LocalDate;

/**
 * Tabla matricula: inscribe a un alumno en una sección.
 *  - REGULAR: su ciclo del periodo (lleva los 5 cursos).
 *  - REPITENCIA: sección de un ciclo anterior; solo lleva los cursos que jaló.
 *  - REFUERZO: sección de refuerzo, fuera de los ciclos.
 */
@Entity
@Table(name = "matricula")
public class Matricula {

    public enum Tipo { REGULAR, REPITENCIA, REFUERZO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_matricula")
    private Integer idMatricula;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_alumno")
    private Alumno alumno;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_seccion")
    private Seccion seccion;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", nullable = false, length = 12)
    private Tipo tipo;

    @Column(name = "fecha_matricula", nullable = false)
    private LocalDate fechaMatricula = LocalDate.now();

    @Column(name = "estado", nullable = false)
    private boolean estado = true;

    protected Matricula() {
    }

    public Matricula(Alumno alumno, Seccion seccion, Tipo tipo) {
        this.alumno = alumno;
        this.seccion = seccion;
        this.tipo = tipo;
    }

    public Integer getIdMatricula() { return idMatricula; }
    public Alumno getAlumno() { return alumno; }
    public Seccion getSeccion() { return seccion; }
    public Tipo getTipo() { return tipo; }
    public void setTipo(Tipo tipo) { this.tipo = tipo; }
    public LocalDate getFechaMatricula() { return fechaMatricula; }
    public boolean isEstado() { return estado; }
    public void setEstado(boolean estado) { this.estado = estado; }
}
