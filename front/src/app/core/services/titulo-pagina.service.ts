import { Injectable, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/**
 * Usa la propiedad `title` de cada ruta para el título de la pestaña del navegador
 * y lo expone como signal para mostrarlo en la barra superior del layout.
 */
@Injectable({ providedIn: 'root' })
export class TituloPaginaService extends TitleStrategy {
  readonly titulo = signal('');

  constructor(private readonly title: Title) {
    super();
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const titulo = this.buildTitle(snapshot) ?? '';
    this.titulo.set(titulo);
    this.title.setTitle(titulo ? `${titulo} · Gestión Académica IDAT` : 'Gestión Académica IDAT');
  }
}
