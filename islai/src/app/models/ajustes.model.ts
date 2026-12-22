// Forma de los datos de la tabla "ajustes"
export interface Ajustes {
  usuarioId: number;
  tema: 'claro' | 'oscuro';
  tamanoLetra: 'pequena' | 'normal' | 'grande';
  tipoLetra: string;
}
