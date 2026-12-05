import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app.module';

// Angular 22 funciona sin zone.js (zoneless): la vista se actualiza con signals y eventos
platformBrowser()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));
