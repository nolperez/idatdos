import { Directive, Input, OnDestroy, OnInit, TemplateRef, ViewContainerRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { Rol } from '../../core/models/rol.model';
import { AuthService } from '../../core/services/auth.service';

/**
 * Directiva estructural: muestra el contenido solo si el usuario tiene alguno de los roles.
 * Evita repetir condiciones de rol en las plantillas.
 * Uso: <button *appTieneRol="['admin']">Eliminar</button>
 */
@Directive({ selector: '[appTieneRol]', standalone: false })
export class TieneRolDirective implements OnInit, OnDestroy {
  @Input({ required: true }) appTieneRol: Rol[] = [];

  private visible = false;
  private suscripcion?: Subscription;

  constructor(
    private readonly plantilla: TemplateRef<unknown>,
    private readonly contenedor: ViewContainerRef,
    private readonly auth: AuthService
  ) {}

  ngOnInit(): void {
    this.suscripcion = this.auth.sesion$.subscribe(() => this.actualizar());
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }

  private actualizar(): void {
    const permitido = this.auth.tieneRol(this.appTieneRol);
    if (permitido && !this.visible) {
      this.contenedor.createEmbeddedView(this.plantilla);
    } else if (!permitido && this.visible) {
      this.contenedor.clear();
    }
    this.visible = permitido;
  }
}
