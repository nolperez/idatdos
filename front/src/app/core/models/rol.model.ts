export type Rol = 'admin' | 'profesor' | 'estudiante';

export const ROLES: readonly Rol[] = ['admin', 'profesor', 'estudiante'];

export const ROL_ETIQUETAS: Record<Rol, string> = {
  admin: 'Administrador',
  profesor: 'Profesor',
  estudiante: 'Estudiante'
};
