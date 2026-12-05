import { LOCALE_ID, NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEsPe from '@angular/common/locales/es-PE';
import { BrowserModule } from '@angular/platform-browser';
import { TitleStrategy } from '@angular/router';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { LayoutModule } from './layout/layout.module';
import { ErroresModule } from './errores/errores.module';
import { TituloPaginaService } from './core/services/titulo-pagina.service';

// Fechas y números en formato peruano (ej. "jueves 27 de noviembre")
registerLocaleData(localeEsPe);

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, CoreModule, LayoutModule, ErroresModule, AppRoutingModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es-PE' },
    // Título de cada ruta en la pestaña del navegador y en la barra superior
    { provide: TitleStrategy, useExisting: TituloPaginaService }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
