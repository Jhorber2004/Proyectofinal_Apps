// Forma de los datos de la tabla "usuarios"
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  contrasena: string;
  rol: 'estudiante' | 'docente';
}
