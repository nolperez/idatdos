import { Directive, HostBinding, Input, OnChanges } from '@angular/core';
import { diasHasta } from '../../core/models/curso.model';

/**
 * Resalta un elemento cuando la fecha indicada (inicio de un curso) está dentro de los
 * próximos N días. Agrega la clase CSS "proximo-inicio" y un tooltip nativo con los días restantes.
 * Uso: <tr [appProximoInicio]="curso.fechaInicio" [diasAviso]="7">
 */
@Directive({ selector: '[appProximoInicio]', standalone: false })
export class ProximoInicioDirective implements OnChanges {
  @Input({ required: true }) appProximoInicio!: string;
  @Input() diasAviso = 7;

  @HostBinding('class.proximo-inicio') resaltado = false;
  @HostBinding('attr.title') titulo: string | null = null;

  ngOnChanges(): void {
    const dias = this.appProximoInicio ? diasHasta(this.appProximoInicio) : -1;
    this.resaltado = dias >= 0 && dias <= this.diasAviso;
    this.titulo = this.resaltado ? this.describir(dias) : null;
  }

  private describir(dias: number): string {
    if (dias === 0) return 'El curso comienza hoy';
    if (dias === 1) return 'El curso comienza mañana';
    return `El curso comienza en ${dias} días`;
  }
}
