import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import {
  addOutline,
  chatbubbleEllipsesOutline,
  contrastOutline,
  createOutline,
  documentTextOutline,
  folderOpenOutline,
  layersOutline,
  openOutline,
  peopleOutline,
  playCircleOutline,
  ribbonOutline,
  saveOutline,
  sendOutline,
  settingsOutline,
  trashOutline,
} from 'ionicons/icons';
import { ActividadIsla, Foro, ForoMensaje, Isla, Pdf, Video } from '../../models/isla.model';
import { IntentoDetalle, Pregunta, TipoPregunta } from '../../models/pregunta.model';
import { Usuario } from '../../models/usuario.model';
import { AjustesService } from '../../services/ajustes';
import { BaseDatosService } from '../../services/base-datos';
import { SesionService } from '../../services/sesion';

interface ResumenEstudiante {
  estudiante: Usuario;
  intentos: IntentoDetalle[];
  islasAprobadas: number;
  promedio: number | null;
}

@Component({
  selector: 'app-docente',
  templateUrl: './docente.page.html',
  styleUrls: ['./docente.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
})
export class DocentePage {
  readonly contrastOutline = contrastOutline;
  readonly settingsOutline = settingsOutline;
  readonly addOutline = addOutline;
  readonly createOutline = createOutline;
  readonly trashOutline = trashOutline;
  readonly saveOutline = saveOutline;
  readonly documentTextOutline = documentTextOutline;
  readonly openOutline = openOutline;
  readonly playCircleOutline = playCircleOutline;
  readonly chatbubbleEllipsesOutline = chatbubbleEllipsesOutline;
  readonly sendOutline = sendOutline;
  readonly layersOutline = layersOutline;
  readonly peopleOutline = peopleOutline;
  readonly folderOpenOutline = folderOpenOutline;
  readonly ribbonOutline = ribbonOutline;

  usuario: Usuario | null = null;
  pestana: 'islas' | 'contenido' | 'foros' | 'preguntas' | 'notas' = 'islas';
  mensaje = '';

  islas: Isla[] = [];
  estudiantes: Usuario[] = [];
  intentos: IntentoDetalle[] = [];
  totalRecursos = 0;

  // Formulario de isla
  mostrarFormIsla = false;
  islaEditandoId: number | null = null;
  islaForm = {
    titulo: '',
    descripcion: '',
    contenido: '',
    orden: 1,
    icono: 'compass-outline',
  };

  // Contenido por isla (Texto, Videos, Documentos y Actividades)
  islaContenidoId = 0;
  textoUnidad = '';
  videos: Video[] = [];
  pdfs: Pdf[] = [];
  actividades: ActividadIsla[] = [];
  nuevoVideo = {
    titulo: '',
    url: '',
    descripcion: '',
  };
  nuevaActividad = {
    titulo: '',
    consigna: '',
    tipo: 'practica' as 'practica' | 'reto' | 'reflexion',
  };

  // Foros por isla
  islaForosId = 0;
  foros: Foro[] = [];
  mensajesForo: Record<number, ForoMensaje[]> = {};
  respuestaForo: Record<number, string> = {};
  nuevoForo = {
    titulo: '',
    descripcion: '',
  };

  // Preguntas por isla (3 tipos)
  islaPreguntasId = 0;
  preguntas: Pregunta[] = [];
  nuevaPregunta = {
    tipo: 'opcion_multiple' as TipoPregunta,
    enunciado: '',
    opcionA: '',
    opcionB: '',
    opcionC: '',
    opcionD: '',
    correcta: 'A',
  };

  // Orden de las notas
  ordenNotas: 'nombre' | 'mayor' | 'menor' | 'avance' = 'nombre';

  constructor(
    private bd: BaseDatosService,
    private sesion: SesionService,
    private ajustes: AjustesService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    this.usuario = await this.sesion.restaurarSesion();
    if (!this.usuario || this.usuario.rol !== 'docente') {
      void this.router.navigateByUrl('/login', { replaceUrl: true });
      return;
    }

    await this.ajustes.cargarParaUsuario(this.usuario.id);
    await this.cargarTodo();
  }

  async cargarTodo(): Promise<void> {
    this.islas = await this.bd.obtenerIslas();
    this.estudiantes = await this.bd.obtenerEstudiantes();
    this.intentos = await this.bd.obtenerTodosLosIntentos();
    this.totalRecursos = await this.bd.contarRecursosTotales();

    if (this.islas.length > 0) {
      if (!this.islaContenidoId) this.islaContenidoId = this.islas[0].id;
      if (!this.islaForosId) this.islaForosId = this.islas[0].id;
      if (!this.islaPreguntasId) this.islaPreguntasId = this.islas[0].id;

      await this.cargarContenidoIsla();
      await this.cargarForos();
      await this.cargarPreguntas();
    }
    this.cdr.detectChanges();
  }

  async alternarTema(): Promise<void> {
    if (this.usuario) {
      await this.ajustes.alternarTema(this.usuario.id);
    }
  }

  // ==================== 1. ISLAS ====================

  nuevaIsla(): void {
    this.pestana = 'islas';
    this.mostrarFormIsla = true;
    this.islaEditandoId = null;
    this.islaForm = {
      titulo: '',
      descripcion: '',
      contenido: '',
      orden: this.islas.length + 1,
      icono: 'compass-outline',
    };
  }

  editarIsla(isla: Isla): void {
    this.mostrarFormIsla = true;
    this.islaEditandoId = isla.id;
    this.islaForm = {
      titulo: isla.titulo,
      descripcion: isla.descripcion,
      contenido: isla.contenido,
      orden: isla.orden,
      icono: isla.icono,
    };
  }

  async guardarIsla(): Promise<void> {
    if (!this.islaForm.titulo.trim() || !this.islaForm.descripcion.trim()) {
      this.mostrarAviso('Completa el título y la descripción de la isla.');
      return;
    }

    if (this.islaEditandoId !== null) {
      await this.bd.actualizarIsla({
        id: this.islaEditandoId,
        ...this.islaForm,
      });
      this.mostrarAviso('Isla actualizada.');
    } else {
      await this.bd.crearIsla(this.islaForm);
      this.mostrarAviso('Nueva isla creada.');
    }

    this.mostrarFormIsla = false;
    this.islaEditandoId = null;
    await this.cargarTodo();
  }

  async eliminarIsla(id: number): Promise<void> {
    await this.bd.eliminarIsla(id);
    this.mostrarAviso('Isla eliminada.');
    await this.cargarTodo();
  }

  // ==================== 2. CONTENIDO (TEXTO, VIDEOS, DOCUMENTOS) ====================

  async cargarContenidoIsla(): Promise<void> {
    if (!this.islaContenidoId) return;
    const isla = this.islas.find((item) => item.id === this.islaContenidoId);
    this.textoUnidad = isla?.contenido ?? '';
    this.videos = await this.bd.obtenerVideosPorIsla(this.islaContenidoId);
    this.pdfs = await this.bd.obtenerPdfsPorIsla(this.islaContenidoId);
    this.actividades = await this.bd.obtenerActividadesPorIsla(this.islaContenidoId);
    this.cdr.detectChanges();
  }

  async guardarTextoUnidad(): Promise<void> {
    const isla = this.islas.find((item) => item.id === this.islaContenidoId);
    if (!isla) return;
    await this.bd.actualizarIsla({
      ...isla,
      contenido: this.textoUnidad,
    });
    this.mostrarAviso('Texto de la unidad guardado.');
    await this.cargarTodo();
  }

  async agregarVideo(): Promise<void> {
    if (!this.islaContenidoId || !this.nuevoVideo.titulo.trim() || !this.nuevoVideo.url.trim()) {
      this.mostrarAviso('Ingresa el título y el enlace del video.');
      return;
    }

    await this.bd.agregarVideo({
      islaId: this.islaContenidoId,
      titulo: this.nuevoVideo.titulo.trim(),
      url: this.nuevoVideo.url.trim(),
      descripcion: this.nuevoVideo.descripcion.trim(),
    });
    this.nuevoVideo = { titulo: '', url: '', descripcion: '' };
    this.mostrarAviso('Video agregado a la isla.');
    this.totalRecursos = await this.bd.contarRecursosTotales();
    await this.cargarContenidoIsla();
  }

  abrirVideo(url: string): void {
    window.open(url, '_blank', 'noopener');
  }

  async eliminarVideo(id: number): Promise<void> {
    await this.bd.eliminarVideo(id);
    this.mostrarAviso('Video eliminado.');
    this.totalRecursos = await this.bd.contarRecursosTotales();
    await this.cargarContenidoIsla();
  }

  subirDocumento(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo || !this.islaContenidoId) return;

    const lector = new FileReader();
    lector.onload = async () => {
      const rutaBase64 = String(lector.result ?? '');
      await this.bd.agregarPdf(this.islaContenidoId, archivo.name, rutaBase64);
      this.mostrarAviso(`Documento "${archivo.name}" agregado.`);
      input.value = '';
      this.totalRecursos = await this.bd.contarRecursosTotales();
      await this.cargarContenidoIsla();
    };
    lector.readAsDataURL(archivo);
  }

  abrirDocumento(pdf: Pdf): void {
    const enlace = document.createElement('a');
    enlace.href = pdf.ruta;
    enlace.download = pdf.nombre;
    enlace.target = '_blank';
    enlace.click();
  }

  async eliminarDocumento(id: number): Promise<void> {
    await this.bd.eliminarPdf(id);
    this.mostrarAviso('Documento eliminado.');
    this.totalRecursos = await this.bd.contarRecursosTotales();
    await this.cargarContenidoIsla();
  }

  async agregarActividad(): Promise<void> {
    if (
      !this.islaContenidoId ||
      !this.nuevaActividad.titulo.trim() ||
      !this.nuevaActividad.consigna.trim()
    ) {
      this.mostrarAviso('Completa el título y la consigna de la actividad.');
      return;
    }

    await this.bd.crearActividad({
      islaId: this.islaContenidoId,
      titulo: this.nuevaActividad.titulo.trim(),
      consigna: this.nuevaActividad.consigna.trim(),
      tipo: this.nuevaActividad.tipo,
    });
    this.nuevaActividad = { titulo: '', consigna: '', tipo: 'practica' };
    this.mostrarAviso('Actividad agregada a la isla.');
    this.totalRecursos = await this.bd.contarRecursosTotales();
    await this.cargarContenidoIsla();
  }

  async eliminarActividad(id: number): Promise<void> {
    await this.bd.eliminarActividad(id);
    this.mostrarAviso('Actividad eliminada.');
    this.totalRecursos = await this.bd.contarRecursosTotales();
    await this.cargarContenidoIsla();
  }

  // ==================== 3. FOROS ====================

  async cargarForos(): Promise<void> {
    if (!this.islaForosId) return;
    this.foros = await this.bd.obtenerForosPorIsla(this.islaForosId);
    this.mensajesForo = {};
    for (const foro of this.foros) {
      this.mensajesForo[foro.id] = await this.bd.obtenerMensajesForo(foro.id);
    }
    this.cdr.detectChanges();
  }

  async crearForo(): Promise<void> {
    if (
      !this.islaForosId ||
      !this.usuario ||
      !this.nuevoForo.titulo.trim() ||
      !this.nuevoForo.descripcion.trim()
    ) {
      this.mostrarAviso('Completa el título y la consigna del foro.');
      return;
    }

    await this.bd.crearForo({
      islaId: this.islaForosId,
      titulo: this.nuevoForo.titulo.trim(),
      descripcion: this.nuevoForo.descripcion.trim(),
      autorNombre: this.usuario.nombre,
      fecha: new Date().toLocaleDateString('es-EC'),
    });
    this.nuevoForo = { titulo: '', descripcion: '' };
    this.mostrarAviso('Foro publicado.');
    this.totalRecursos = await this.bd.contarRecursosTotales();
    await this.cargarForos();
  }

  async responderForo(foroId: number): Promise<void> {
    const texto = (this.respuestaForo[foroId] ?? '').trim();
    if (!texto || !this.usuario) return;

    await this.bd.agregarMensajeForo({
      foroId,
      autorNombre: this.usuario.nombre,
      autorRol: 'docente',
      mensaje: texto,
      fecha: new Date().toLocaleDateString('es-EC'),
    });
    this.respuestaForo[foroId] = '';
    this.mensajesForo[foroId] = await this.bd.obtenerMensajesForo(foroId);
    this.cdr.detectChanges();
  }

  async eliminarForo(id: number): Promise<void> {
    await this.bd.eliminarForo(id);
    this.mostrarAviso('Foro eliminado.');
    this.totalRecursos = await this.bd.contarRecursosTotales();
    await this.cargarForos();
  }

  // ==================== 4. PREGUNTAS ====================

  async cargarPreguntas(): Promise<void> {
    if (!this.islaPreguntasId) return;
    this.preguntas = await this.bd.obtenerPreguntasPorIsla(this.islaPreguntasId);
    this.cdr.detectChanges();
  }

  cambiarTipoPregunta(): void {
    if (this.nuevaPregunta.tipo === 'verdadero_falso') {
      this.nuevaPregunta.correcta = 'V';
    } else if (this.nuevaPregunta.tipo === 'opcion_multiple') {
      this.nuevaPregunta.correcta = 'A';
    } else {
      this.nuevaPregunta.correcta = '1,2,3';
    }
  }

  etiquetaTipo(tipo: TipoPregunta): string {
    if (tipo === 'verdadero_falso') return 'Verdadero / Falso';
    if (tipo === 'ordenar') return 'Ordenar';
    return 'Opción múltiple';
  }

  async agregarPregunta(): Promise<void> {
    const p = this.nuevaPregunta;
    if (!this.islaPreguntasId || !p.enunciado.trim()) {
      this.mostrarAviso('Escribe el enunciado de la pregunta.');
      return;
    }

    if (p.tipo === 'opcion_multiple') {
      if (!p.opcionA.trim() || !p.opcionB.trim() || !p.opcionC.trim() || !p.opcionD.trim()) {
        this.mostrarAviso('Completa las cuatro opciones (A, B, C y D).');
        return;
      }
      await this.bd.crearPregunta({
        islaId: this.islaPreguntasId,
        tipo: 'opcion_multiple',
        enunciado: p.enunciado.trim(),
        opcionA: p.opcionA.trim(),
        opcionB: p.opcionB.trim(),
        opcionC: p.opcionC.trim(),
        opcionD: p.opcionD.trim(),
        correcta: p.correcta,
      });
    } else if (p.tipo === 'verdadero_falso') {
      await this.bd.crearPregunta({
        islaId: this.islaPreguntasId,
        tipo: 'verdadero_falso',
        enunciado: p.enunciado.trim(),
        opcionA: 'Verdadero',
        opcionB: 'Falso',
        opcionC: '',
        opcionD: '',
        correcta: p.correcta === 'F' ? 'F' : 'V',
      });
    } else {
      if (!p.opcionA.trim() || !p.opcionB.trim() || !p.opcionC.trim()) {
        this.mostrarAviso('Ingresa al menos 3 pasos en orden correcto.');
        return;
      }
      const correcta = p.opcionD.trim() ? '1,2,3,4' : '1,2,3';
      await this.bd.crearPregunta({
        islaId: this.islaPreguntasId,
        tipo: 'ordenar',
        enunciado: p.enunciado.trim(),
        opcionA: p.opcionA.trim(),
        opcionB: p.opcionB.trim(),
        opcionC: p.opcionC.trim(),
        opcionD: p.opcionD.trim(),
        correcta,
      });
    }

    this.nuevaPregunta = {
      tipo: p.tipo,
      enunciado: '',
      opcionA: '',
      opcionB: '',
      opcionC: '',
      opcionD: '',
      correcta: p.tipo === 'verdadero_falso' ? 'V' : p.tipo === 'ordenar' ? '1,2,3' : 'A',
    };
    this.mostrarAviso('Pregunta guardada.');
    await this.cargarPreguntas();
  }

  async eliminarPregunta(id: number): Promise<void> {
    await this.bd.eliminarPregunta(id);
    this.mostrarAviso('Pregunta eliminada.');
    await this.cargarPreguntas();
  }

  // ==================== 5. NOTAS ORDENADAS POR ESTUDIANTE ====================

  get resumenEstudiantesOrdenado(): ResumenEstudiante[] {
    const lista: ResumenEstudiante[] = this.estudiantes.map((estudiante) => {
      const delEstudiante = this.intentos
        .filter((item) => item.usuarioId === estudiante.id)
        .sort((a, b) => a.ordenIsla - b.ordenIsla);

      // Mejor nota por cada isla para calcular promedio y avance
      const mejorPorIsla = new Map<number, number>();
      for (const intento of delEstudiante) {
        const previa = mejorPorIsla.get(intento.islaId) ?? -1;
        if (intento.nota > previa) {
          mejorPorIsla.set(intento.islaId, intento.nota);
        }
      }

      const notas = Array.from(mejorPorIsla.values());
      const islasAprobadas = notas.filter((n) => n >= 7).length;
      const promedio =
        notas.length > 0
          ? Math.round((notas.reduce((acc, n) => acc + n, 0) / notas.length) * 10) / 10
          : null;

      return {
        estudiante,
        intentos: delEstudiante,
        islasAprobadas,
        promedio,
      };
    });

    if (this.ordenNotas === 'mayor') {
      return lista.sort((a, b) => (b.promedio ?? -1) - (a.promedio ?? -1));
    }
    if (this.ordenNotas === 'menor') {
      return lista.sort((a, b) => (a.promedio ?? -1) - (b.promedio ?? -1));
    }
    if (this.ordenNotas === 'avance') {
      return lista.sort((a, b) => b.islasAprobadas - a.islasAprobadas);
    }
    return lista.sort((a, b) => a.estudiante.nombre.localeCompare(b.estudiante.nombre));
  }

  async guardarCalificacion(intento: IntentoDetalle): Promise<void> {
    const notaLimpia = Math.min(10, Math.max(0, Number(intento.nota)));
    intento.nota = notaLimpia;
    await this.bd.actualizarCalificacionDocente(
      intento.id,
      notaLimpia,
      intento.comentarioDocente,
    );
    this.mostrarAviso(`Calificación actualizada para ${intento.nombreEstudiante}.`);
  }

  private mostrarAviso(texto: string): void {
    this.mensaje = texto;
    this.cdr.detectChanges();
    setTimeout(() => {
      if (this.mensaje === texto) {
        this.mensaje = '';
        this.cdr.detectChanges();
      }
    }, 3500);
  }
}
