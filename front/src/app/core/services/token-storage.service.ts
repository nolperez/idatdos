import { Injectable } from '@angular/core';

const CLAVE_TOKEN = 'idat_token';

// Encapsula el almacenamiento del JWT. Se usa sessionStorage:
// la sesión termina al cerrar la pestaña o el navegador.
@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  guardar(token: string): void {
    sessionStorage.setItem(CLAVE_TOKEN, token);
  }

  obtener(): string | null {
    return sessionStorage.getItem(CLAVE_TOKEN);
  }

  limpiar(): void {
    sessionStorage.removeItem(CLAVE_TOKEN);
  }
}
