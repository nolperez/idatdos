import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { switchMap } from 'rxjs';
import { Curso } from '../../core/models/curso.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { obtenerMensajeError } from '../../core/utils/error.util';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { CursosService } from '../services/cursos.service';

// Ruta parametrizada /cursos/:id
@Component({
  selector: 'app-curso-detalle',
  standalone: false,
  templateUrl: './curso-detalle.component.html'
})
export class CursoDetalleComponent implements OnInit {
  readonly curso = signal<Curso | null>(null);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly cursosService: CursosService,
    private readonly notificacion: NotificacionService,
    private readonly dialog: MatDialog,
    private readonly auth: AuthService
  ) {}

  ngOnInit(): void {
    // paramMap es un Observable: si cambia el :id sin salir de la vista, se vuelve a consultar
    this.route.paramMap
      .pipe(switchMap((params) => this.cursosService.obtener(Number(params.get('id')))))
      .subscribe({
        next: (curso) => this.curso.set(curso),
        error: (err: unknown) => this.error.set(obtenerMensajeError(err, 'No se pudo cargar el curso'))
      });
  }

  // Notas: el admin gestiona matrículas de cualquier curso; el profesor solo califica los cursos que dicta
  puedeVerNotas(curso: Curso): boolean {
    return this.auth.rol() === 'admin' || (this.auth.rol() === 'profesor' && curso.esDictadoPor(this.auth.sesion()?.id));
  }

  desactivar(curso: Curso): void {
    const data: ConfirmDialogData = {
      titulo: 'Desactivar curso',
      mensaje: `"${curso.nombre}" dejará de verse para docentes y alumnos. Sus notas se conservan.`,
      textoConfirmar: 'Desactivar',
      icono: 'block'
    };
    this.dialog
      .open(ConfirmDialogComponent, { data })
      .afterClosed()
      .subscribe((confirmado: boolean) => {
        if (!confirmado) return;
        this.cursosService.eliminar(curso.id).subscribe({
          next: () => {
            this.notificacion.exito('Curso desactivado');
            this.router.navigate(['/cursos']);
          },
          error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo desactivar el curso'))
        });
      });
  }

  reactivar(curso: Curso): void {
    this.cursosService.reactivar(curso.id).subscribe({
      next: (actualizado) => {
        this.curso.set(actualizado);
        this.notificacion.exito('Curso reactivado');
      },
      error: (err: unknown) => this.notificacion.error(obtenerMensajeError(err, 'No se pudo reactivar el curso'))
    });
  }
}
