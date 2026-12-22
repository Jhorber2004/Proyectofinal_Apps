import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import {
  bookOutline,
  chatbubbleEllipsesOutline,
  checkmarkCircleOutline,
  createOutline,
  documentTextOutline,
  helpCircleOutline,
  openOutline,
  playCircleOutline,
  sendOutline,
  trophyOutline,
} from 'ionicons/icons';
import {
  ActividadIsla,
  EntregaActividad,
  Foro,
  ForoMensaje,
  Isla,
  Pdf,
  Video,
} from '../../models/isla.model';
import { Intento } from '../../models/pregunta.model';
import { Usuario } from '../../models/usuario.model';
import { BaseDatosService } from '../../services/base-datos';
import { SesionService } from '../../services/sesion';

@Component({
  selector: 'app-isla',
  templateUrl: './isla.page.html',
  styleUrls: ['./isla.page.scss'],
  imports: [
    FormsModule,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
})
export class IslaPage {
  readonly bookOutline = bookOutline;
  readonly documentTextOutline = documentTextOutline;
  readonly openOutline = openOutline;
  readonly helpCircleOutline = helpCircleOutline;
  readonly trophyOutline = trophyOutline;
  readonly playCircleOutline = playCircleOutline;
  readonly chatbubbleEllipsesOutline = chatbubbleEllipsesOutline;
  readonly sendOutline = sendOutline;
  readonly createOutline = createOutline;
  readonly checkmarkCircleOutline = checkmarkCircleOutline;

  usuario: Usuario | null = null;
  isla: Isla | null = null;
  pdfs: Pdf[] = [];
  videos: Video[] = [];
  foros: Foro[] = [];
  actividades: ActividadIsla[] = [];
  mensajesPorForo: Record<number, ForoMensaje[]> = {};
  nuevoMensaje: Record<number, string> = {};
  respuestasActividad: Record<number, string> = {};
  entregasPorActividad: Record<number, EntregaActividad> = {};
  avisoActividad: Record<number, string> = {};

  esIslaFinal = false;
  ultimoIntento: Intento | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bd: BaseDatosService,
    private sesion: SesionService,
    private cdr: ChangeDetectorRef,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    this.usuario = await this.sesion.restaurarSesion();
    if (!this.usuario) {
      void this.router.navigateByUrl('/login', { replaceUrl: true });
      return;
    }

    const id = Number(this.route.snapshot.paramMap.get('id'));
    const todas = await this.bd.obtenerIslas();
    this.isla = todas.find((item) => item.id === id) ?? null;

    if (!this.isla) {
      void this.router.navigateByUrl('/mapa', { replaceUrl: true });
      return;
    }

    const ultima = todas[todas.length - 1];
    this.esIslaFinal = ultima?.id === this.isla.id;
    this.pdfs = await this.bd.obtenerPdfsPorIsla(this.isla.id);
    this.videos = await this.bd.obtenerVideosPorIsla(this.isla.id);
    this.actividades = await this.bd.obtenerActividadesPorIsla(this.isla.id);
    await this.cargarForos();
    await this.cargarEntregas();

    const intentos = await this.bd.obtenerIntentosPorUsuario(this.usuario.id);
    this.ultimoIntento = intentos.find((i) => i.islaId === this.isla?.id) ?? null;
    this.cdr.detectChanges();
  }

  private async cargarForos(): Promise<void> {
    if (!this.isla) return;
    this.foros = await this.bd.obtenerForosPorIsla(this.isla.id);
    this.mensajesPorForo = {};
    for (const foro of this.foros) {
      this.mensajesPorForo[foro.id] = await this.bd.obtenerMensajesForo(foro.id);
    }
  }

  private async cargarEntregas(): Promise<void> {
    if (!this.usuario) return;
    const entregas = await this.bd.obtenerEntregasUsuario(this.usuario.id);
    this.entregasPorActividad = {};
    for (const entrega of entregas) {
      this.entregasPorActividad[entrega.actividadId] = entrega;
      this.respuestasActividad[entrega.actividadId] = entrega.respuesta;
    }
  }

  parrafos(): string[] {
    if (!this.isla) return [];
    return this.isla.contenido.split('\n\n').filter((p) => p.trim().length > 0);
  }

  etiquetaActividad(tipo: ActividadIsla['tipo']): string {
    if (tipo === 'reto') return 'Reto';
    if (tipo === 'reflexion') return 'Reflexión';
    return 'Práctica';
  }

  abrirDocumento(pdf: Pdf): void {
    const enlace = document.createElement('a');
    enlace.href = pdf.ruta;
    enlace.download = pdf.nombre;
    enlace.target = '_blank';
    enlace.click();
  }

  abrirVideo(url: string): void {
    window.open(url, '_blank', 'noopener');
  }

  async guardarActividad(actividadId: number): Promise<void> {
    const texto = (this.respuestasActividad[actividadId] ?? '').trim();
    if (!texto || !this.usuario) return;

    const fecha = new Date().toLocaleDateString('es-EC');
    await this.bd.guardarEntregaActividad({
      actividadId,
      usuarioId: this.usuario.id,
      respuesta: texto,
      fecha,
    });

    this.entregasPorActividad[actividadId] = {
      id: 0,
      actividadId,
      usuarioId: this.usuario.id,
      respuesta: texto,
      fecha,
    };
    this.avisoActividad[actividadId] = 'Actividad guardada correctamente.';
    this.cdr.detectChanges();
  }

  async responderForo(foroId: number): Promise<void> {
    const texto = (this.nuevoMensaje[foroId] ?? '').trim();
    if (!texto || !this.usuario) return;

    await this.bd.agregarMensajeForo({
      foroId,
      autorNombre: this.usuario.nombre,
      autorRol: this.usuario.rol,
      mensaje: texto,
      fecha: new Date().toLocaleDateString('es-EC'),
    });

    this.nuevoMensaje[foroId] = '';
    this.mensajesPorForo[foroId] = await this.bd.obtenerMensajesForo(foroId);
    this.cdr.detectChanges();
  }

  irAEvaluacion(): void {
    if (!this.isla) return;
    if (this.esIslaFinal) {
      void this.router.navigate(['/prueba-final']);
    } else {
      void this.router.navigate(['/cuestionario', this.isla.id]);
    }
  }
}
