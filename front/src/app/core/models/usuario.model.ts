import { Rol, ROL_ETIQUETAS } from './rol.model';

// Perfil de la tabla docente (solo usuarios con rol profesor)
export interface PerfilDocente {
  idDocente?: number;
  especialidad: string | null;
  gradoAcademico: string | null;
  telefono: string | null;
}

// Perfil de la tabla alumno (solo usuarios con rol estudiante)
export interface PerfilAlumno {
  idAlumno?: number;
  carreraId: number;
  carreraNombre?: string;
  dniApoderado: string | null;
  telefono: string | null;
  fechaNacimiento: string | null; // AAAA-MM-DD
}

// Estructura tal como llega desde la API
export interface UsuarioDto {
  id: number;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: Rol;
  activo: boolean;
  fechaCreacion: string;
  docente: PerfilDocente | null;
  alumno: PerfilAlumno | null;
}

// Datos que se envían en POST / PUT (la contraseña es opcional al editar)
export interface UsuarioPayload {
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: Rol;
  activo: boolean;
  password?: string;
  docente?: PerfilDocente;
  alumno?: PerfilAlumno;
}

export class Usuario implements UsuarioDto {
  constructor(
    public id: number,
    public dni: string,
    public nombre: string,
    public apellido: string,
    public email: string,
    public rol: Rol,
    public activo: boolean,
    public fechaCreacion: string,
    public docente: PerfilDocente | null,
    public alumno: PerfilAlumno | null
  ) {}

  static desdeApi(dto: UsuarioDto): Usuario {
    return new Usuario(dto.id, dto.dni, dto.nombre, dto.apellido, dto.email, dto.rol, dto.activo,
      dto.fechaCreacion, dto.docente, dto.alumno);
  }

  get nombreCompleto(): string {
    return `${this.nombre} ${this.apellido}`;
  }

  get rolEtiqueta(): string {
    return ROL_ETIQUETAS[this.rol];
  }
}
