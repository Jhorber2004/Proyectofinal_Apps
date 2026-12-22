// Forma de los datos de la tabla "islas"
export interface Isla {
  id: number;
  titulo: string;
  descripcion: string;
  contenido: string;
  orden: number;
  icono: string;
}

// Forma de los datos de la tabla "pdfs" (documentos del curso)
export interface Pdf {
  id: number;
  islaId: number;
  nombre: string;
  ruta: string;
}

// Forma de los datos de la tabla "videos"
export interface Video {
  id: number;
  islaId: number;
  titulo: string;
  url: string;
  descripcion: string;
}

// Forma de los datos de la tabla "foros"
export interface Foro {
  id: number;
  islaId: number;
  titulo: string;
  descripcion: string;
  autorNombre: string;
  fecha: string;
}

// Respuestas publicadas dentro de un foro
export interface ForoMensaje {
  id: number;
  foroId: number;
  autorNombre: string;
  autorRol: 'estudiante' | 'docente';
  mensaje: string;
  fecha: string;
}

// Actividades prácticas o retos asignados a una isla
export interface ActividadIsla {
  id: number;
  islaId: number;
  titulo: string;
  consigna: string;
  tipo: 'practica' | 'reto' | 'reflexion';
}

// Entrega de un estudiante en una actividad práctica
export interface EntregaActividad {
  id: number;
  actividadId: number;
  usuarioId: number;
  respuesta: string;
  fecha: string;
}
