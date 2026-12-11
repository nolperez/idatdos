import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EstadoCursoPipe } from './pipes/estado-curso.pipe';
import { CondicionPipe } from './pipes/condicion.pipe';
import { NotaEnteraPipe } from './pipes/nota-entera.pipe';
import { ProximoInicioDirective } from './directives/proximo-inicio.directive';
import { TieneRolDirective } from './directives/tiene-rol.directive';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { AvatarComponent } from './components/avatar/avatar.component';
import { EstadoVacioComponent } from './components/estado-vacio/estado-vacio.component';
import { TarjetaEstadisticaComponent } from './components/tarjeta-estadistica/tarjeta-estadistica.component';

const MATERIAL = [
  MatButtonModule, MatCardModule, MatChipsModule, MatDialogModule, MatDividerModule,
  MatAutocompleteModule, MatFormFieldModule, MatIconModule, MatInputModule, MatListModule, MatMenuModule, MatPaginatorModule,
  MatProgressBarModule, MatProgressSpinnerModule, MatSelectModule, MatSidenavModule,
  MatSlideToggleModule, MatSnackBarModule, MatSortModule, MatTableModule, MatToolbarModule,
  MatTooltipModule
];

const PROPIOS = [
  EstadoCursoPipe, CondicionPipe, NotaEnteraPipe, ProximoInicioDirective, TieneRolDirective,
  ConfirmDialogComponent, AvatarComponent, EstadoVacioComponent, TarjetaEstadisticaComponent
];

// Elementos reutilizados por todos los módulos funcionales
@NgModule({
  declarations: [...PROPIOS],
  imports: [CommonModule, ...MATERIAL],
  exports: [CommonModule, ReactiveFormsModule, RouterModule, ...MATERIAL, ...PROPIOS]
})
export class SharedModule {}
