import { EstadoCurso, TipoSeccion } from './curso.model';

// ---- Carrera [extensión del diagrama] ----
export interface CarreraDto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  creditosRequeridos: number;
  activo: boolean;
}

export type CarreraPayload = Omit<CarreraDto, 'id'>;

// ---- Sección: ciclo de una carrera en un periodo, o grupo de refuerzo ----
export interface SeccionDto {
  id: number;
  nombre: string;
  periodo: string; // ej. 2026-II
  tipo: TipoSeccion;
  numeroCiclo: number | null;
  carreraId: number | null;
  carreraNombre: string | null;
  capacidadMaxima: number;
  activo: boolean;
  cursos: number;
  matriculados: number;
}

export interface SeccionPayload {
  nombre: string;
  periodo: string;
  tipo: TipoSeccion;
  numeroCiclo: number | null;
  carreraId: number | null;
  capacidadMaxima: number;
  activo: boolean;
}

// ---- Matrícula ----
export type TipoMatricula = 'REGULAR' | 'REPITENCIA' | 'REFUERZO';

export const TIPO_MATRICULA_ETIQUETAS: Record<TipoMatricula, string> = {
  REGULAR: 'Regular',
  REPITENCIA: 'Repitencia',
  REFUERZO: 'Refuerzo'
};

export interface MatriculaDto {
  id: number;
  alumnoId: number;
  alumnoNombre: string;
  alumnoEmail: string;
  alumnoDni: string;
  carreraNombre: string;
  seccionId: number;
  seccionNombre: string;
  periodo: string;
  tipo: TipoMatricula;
  fechaMatricula: string;
  activo: boolean;
  cursos: string[]; // códigos de los cursos que lleva en la sección
}

// ---- Notas (tabla nota_curso): Parcial y Final, 50 % cada una ----
export type Condicion = 'aprobado' | 'desaprobado' | 'pendiente';
export type Evaluacion = 'Parcial' | 'Final';

export const CONDICION_ETIQUETAS: Record<Condicion, string> = {
  aprobado: 'Aprobado',
  desaprobado: 'Desaprobado',
  pendiente: 'Pendiente'
};

export interface NotaDto {
  id: number;
  cursoId: number;
  alumnoId: number;
  evaluacion: Evaluacion;
  calificacion: number;
  ponderacion: number;
  fechaRegistro: string;
}

// Fila de la vista de notas de un curso
export interface NotasAlumnoDto {
  alumnoId: number;
  alumnoNombre: string;
  alumnoEmail: string;
  tipoMatricula: TipoMatricula;
  parcial: NotaDto | null;
  notaFinal: NotaDto | null;
  promedio: number | null;
  condicion: Condicion;
}

// ---- Vista del estudiante ----
export interface MiCursoDto {
  cursoId: number;
  codigo: string;
  nombre: string;
  creditos: number;
  estado: EstadoCurso;
  seccionNombre: string;
  periodo: string;
  numeroCiclo: number | null;
  tipoMatricula: TipoMatricula;
  profesorNombre: string | null;
  notaParcial: number | null;
  notaFinal: number | null;
  ponderacionParcial: number | null; // porcentaje registrado con la nota (null si aún no hay nota)
  ponderacionFinal: number | null;
  promedio: number | null; // promedio ponderado con 1 decimal, calculado por la API
  condicion: Condicion;
}

export interface AvanceDto {
  carreraNombre: string;
  creditosRequeridos: number;
  creditosAprobados: number;
  cursosAprobados: number;
  cursosPendientesDeAprobar: string[];
  cicloActual: number | null;
  aptoParaTitulo: boolean;
}

// ---- Vista del docente ----
export interface OpcionDto {
  id: number;
  nombre: string;
  detalle: string | null;
  grupoId: number | null; // en alumnos: id de su carrera
}
