import { Component, Input } from '@angular/core';

const COLORES = ['#0b57d0', '#1b7f3b', '#c25e00', '#6b3fb8', '#00838f', '#ad1457', '#5d4037'];

// Círculo con las iniciales del nombre; el color se deriva del nombre para que sea siempre el mismo
@Component({
  selector: 'app-avatar',
  standalone: false,
  template: `<span class="avatar" [style.width.px]="tamano" [style.height.px]="tamano"
    [style.font-size.px]="tamano * 0.4" [style.background]="color">{{ iniciales }}</span>`,
  styles: `
    .avatar {
      display: inline-grid;
      place-items: center;
      flex-shrink: 0;
      border-radius: 50%;
      color: #fff;
      font-family: Poppins, sans-serif;
      font-weight: 600;
      letter-spacing: 0.5px;
      user-select: none;
    }
  `
})
export class AvatarComponent {
  @Input({ required: true }) nombre = '';
  @Input() tamano = 36;

  get iniciales(): string {
    const partes = this.nombre.trim().split(/\s+/).filter(Boolean);
    return ((partes[0]?.[0] ?? '') + (partes[1]?.[0] ?? '')).toUpperCase() || '?';
  }

  get color(): string {
    const suma = [...this.nombre].reduce((total, letra) => total + letra.charCodeAt(0), 0);
    return COLORES[suma % COLORES.length];
  }
}
