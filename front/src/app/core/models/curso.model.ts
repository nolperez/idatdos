export type EstadoCurso = 'proximo' | 'activo' | 'finalizado';
export type TipoSeccion = 'REGULAR' | 'REFUERZO';

export const ESTADOS_CURSO: readonly EstadoCurso[] = ['proximo', 'activo', 'finalizado'];

// Estructura tal como llega desde la API
export interface CursoDto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  creditos: number;
  cupos: number; // capacidad de la sección
  matriculados: number;
  docenteId: number | null;
  profesorId: number | null; // id de usuario del docente asignado
  profesorNombre: string | null;
  fechaInicio: string; // AAAA-MM-DD
  fechaFin: string;
  estado: EstadoCurso; // programación: la calcula la API con las fechas
  activo: boolean; // false = desactivado (solo lo ve el administrador)
  fechaCreacion: string;
  seccionId: number;
  seccionNombre: string;
  periodo: string;
  numeroCiclo: number | null;
  tipoSeccion: TipoSeccion;
  carreraNombre: string | null;
}

// Datos que se envían en POST / PUT
export interface CursoPayload {
  codigo: string;
  nombre: string;
  descripcion: string;
  creditos: number;
  fechaInicio: string;
  fechaFin: string;
  seccionId: number;
  docenteId: number | null;
  activo?: boolean;
}

const MS_POR_DIA = 24 * 60 * 60 * 1000;

export class Curso implements CursoDto {
  constructor(
    public id: number,
    public codigo: string,
    public nombre: string,
    public descripcion: string | null,
    public creditos: number,
    public cupos: number,
    public matriculados: number,
    public docenteId: number | null,
    public profesorId: number | null,
    public profesorNombre: string | null,
    public fechaInicio: string,
    public fechaFin: string,
    public estado: EstadoCurso,
    public activo: boolean,
    public fechaCreacion: string,
    public seccionId: number,
    public seccionNombre: string,
    public periodo: string,
    public numeroCiclo: number | null,
    public tipoSeccion: TipoSeccion,
    public carreraNombre: string | null
  ) {}

  static desdeApi(d: CursoDto): Curso {
    return new Curso(
      d.id, d.codigo, d.nombre, d.descripcion, d.creditos, d.cupos, d.matriculados, d.docenteId, d.profesorId,
      d.profesorNombre, d.fechaInicio, d.fechaFin, d.estado, d.activo, d.fechaCreacion, d.seccionId,
      d.seccionNombre, d.periodo, d.numeroCiclo, d.tipoSeccion, d.carreraNombre
    );
  }

  get esRefuerzo(): boolean {
    return this.tipoSeccion === 'REFUERZO';
  }

  // Ej. "Ciclo 3 · SIS-C3 2026-II" o "Refuerzo · REF-MAT 2026-II"
  get cicloEtiqueta(): string {
    return this.esRefuerzo ? 'Refuerzo' : `Ciclo ${this.numeroCiclo}`;
  }

  get cuposDisponibles(): number {
    return Math.max(this.cupos - this.matriculados, 0);
  }

  // Días que faltan para el inicio (negativo si ya empezó)
  diasParaInicio(hoy: Date = new Date()): number {
    return diasHasta(this.fechaInicio, hoy);
  }

  esDictadoPor(usuarioId: number | undefined): boolean {
    return usuarioId !== undefined && this.profesorId === usuarioId;
  }
}

// Diferencia en días entre hoy y una fecha AAAA-MM-DD, sin considerar la hora
export function diasHasta(fecha: string, hoy: Date = new Date()): number {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const objetivo = Date.UTC(anio, mes - 1, dia);
  const actual = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((objetivo - actual) / MS_POR_DIA);
}
