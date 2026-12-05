import { Component } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: false,
  template: '<router-outlet />'
})
export class AppComponent {
  constructor(iconos: MatIconRegistry) {
    // index.html carga la fuente "Material Symbols Outlined"
    iconos.setDefaultFontSetClass('material-symbols-outlined');
  }
}
