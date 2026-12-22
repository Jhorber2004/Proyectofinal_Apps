export type TipoPregunta = 'opcion_multiple' | 'verdadero_falso' | 'ordenar';

// Forma de los datos de la tabla "preguntas"
export interface Pregunta {
  id: number;
  islaId: number;
  tipo: TipoPregunta;
  enunciado: string;
  opcionA: string;
  opcionB: string;
  opcionC: string;
  opcionD: string;
  // Para opcion_multiple: 'A'|'B'|'C'|'D'; para verdadero_falso: 'V'|'F'; para ordenar: '1,2,3,4'
  correcta: string;
}

// Forma de los datos de la tabla "intentos"
export interface Intento {
  id: number;
  usuarioId: number;
  islaId: number;
  nota: number;
  fecha: string;
  cambiosPestana: number;
  comentarioDocente: string;
}

// Datos del intento junto con el nombre del estudiante y la isla (para el panel docente)
export interface IntentoDetalle extends Intento {
  nombreEstudiante: string;
  correoEstudiante: string;
  tituloIsla: string;
  ordenIsla: number;
}
