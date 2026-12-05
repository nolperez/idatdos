import { Rol } from './rol.model';
import { UsuarioDto } from './usuario.model';

export interface LoginRequest {
  email: string;
  password: string;
}

// Registro público: solo alumnos (el rol lo fija la API)
export interface RegistroRequest {
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  carreraId: number;
  telefono: string | null;
  fechaNacimiento: string | null;
}

export interface LoginResponse {
  token: string;
  expiraEn: number; // milisegundos (epoch)
  usuario: UsuarioDto;
}

// Contenido (claims) del JWT emitido por la API
export interface JwtPayload {
  sub: string; // email
  id: number;
  rol: Rol;
  nombre: string;
  iat: number;
  exp: number; // segundos (epoch)
}
