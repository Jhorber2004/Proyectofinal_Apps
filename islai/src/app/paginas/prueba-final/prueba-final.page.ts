import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonRadio,
  IonRadioGroup,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import {
  alertCircleOutline,
  arrowDownOutline,
  arrowUpOutline,
  checkmarkDoneOutline,
  mapOutline,
  playOutline,
  timeOutline,
} from 'ionicons/icons';
import { Isla } from '../../models/isla.model';
import { Intento, Pregunta } from '../../models/pregunta.model';
import { BaseDatosService } from '../../services/base-datos';
import { SesionService } from '../../services/sesion';

interface PasoOrden {
  numeroCorrecto: number;
  texto: string;
}

@Component({
  selector: 'app-prueba-final',
  templateUrl: './prueba-final.page.html',
  styleUrls: ['./prueba-final.page.scss'],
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
    IonChip,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonRadio,
    IonRadioGroup,
    IonTitle,
    IonToolbar,
  ],
})
export class PruebaFinalPage implements OnDestroy {
  readonly timeOutline = timeOutline;
  readonly alertCircleOutline = alertCircleOutline;
  readonly playOutline = playOutline;
  readonly checkmarkDoneOutline = checkmarkDoneOutline;
  readonly mapOutline = mapOutline;
  readonly arrowUpOutline = arrowUpOutline;
  readonly arrowDownOutline = arrowDownOutline;

  islaFinal: Isla | null = null;
  preguntas: Pregunta[] = [];
  respuestas: Record<number, string> = {};
  ordenes: Record<number, PasoOrden[]> = {};
  intentoPrevio: Intento | null = null;

  iniciada = false;
  finalizada = false;
  segundosRestantes = 300; // 5 minutos
  cambiosPestana = 0;
  aviso = '';

  private temporizador: ReturnType<typeof setInterval> | null = null;
  private manejadorVisibilidad = () => {
    if (document.hidden && this.iniciada && !this.finalizada) {
      this.cambiosPestana++;
      this.cdr.detectChanges();
    }
  };

  constructor(
    private bd: BaseDatosService,
    private sesion: SesionService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    const usuario = await this.sesion.restaurarSesion();
    if (!usuario) {
      void this.router.navigateByUrl('/login', { replaceUrl: true });
      return;
    }

    const islas = await this.bd.obtenerIslas();
    this.islaFinal = islas[islas.length - 1] ?? null;
    if (!this.islaFinal) {
      void this.router.navigateByUrl('/mapa', { replaceUrl: true });
      return;
    }

    const intentos = await this.bd.obtenerIntentosPorUsuario(usuario.id);
    this.intentoPrevio = intentos.find((i) => i.islaId === this.islaFinal?.id) ?? null;

    if (!this.intentoPrevio) {
      const lista = await this.bd.obtenerPreguntasPorIsla(this.islaFinal.id);
      this.preguntas = this.mezclarPreguntas(lista);
    }
    this.cdr.detectChanges();
  }

  ionViewWillLeave(): void {
    this.detenerControl();
  }

  ngOnDestroy(): void {
    this.detenerControl();
  }

  private mezclarPreguntas(lista: Pregunta[]): Pregunta[] {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  private crearPasosDesordenados(p: Pregunta): PasoOrden[] {
    const pasos: PasoOrden[] = [];
    if (p.opcionA.trim()) pasos.push({ numeroCorrecto: 1, texto: p.opcionA });
    if (p.opcionB.trim()) pasos.push({ numeroCorrecto: 2, texto: p.opcionB });
    if (p.opcionC.trim()) pasos.push({ numeroCorrecto: 3, texto: p.opcionC });
    if (p.opcionD.trim()) pasos.push({ numeroCorrecto: 4, texto: p.opcionD });
    return pasos.reverse();
  }

  moverPaso(preguntaId: number, indice: number, direccion: -1 | 1): void {
    const lista = this.ordenes[preguntaId];
    if (!lista) return;
    const destino = indice + direccion;
    if (destino < 0 || destino >= lista.length) return;
    [lista[indice], lista[destino]] = [lista[destino], lista[indice]];
    this.cdr.detectChanges();
  }

  etiquetaTipo(tipo: Pregunta['tipo']): string {
    if (tipo === 'verdadero_falso') return 'Verdadero o Falso';
    if (tipo === 'ordenar') return 'Ordenar pasos';
    return 'Opción múltiple';
  }

  comenzar(): void {
    this.iniciada = true;
    this.finalizada = false;
    this.segundosRestantes = 300;
    this.cambiosPestana = 0;
    this.respuestas = {};
    this.ordenes = {};
    this.aviso = '';

    for (const p of this.preguntas) {
      if (p.tipo === 'ordenar') {
        this.ordenes[p.id] = this.crearPasosDesordenados(p);
      }
    }

    document.addEventListener('visibilitychange', this.manejadorVisibilidad);
    this.temporizador = setInterval(() => {
      this.segundosRestantes--;
      if (this.segundosRestantes <= 0) {
        this.aviso = 'Se terminó el tiempo. La prueba fue enviada automáticamente.';
        void this.enviar(true);
      }
      this.cdr.detectChanges();
    }, 1000);
  }

  get tiempoFormateado(): string {
    const minutos = Math.floor(this.segundosRestantes / 60);
    const segundos = this.segundosRestantes % 60;
    return `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
  }

  async enviar(automatico = false): Promise<void> {
    if (this.finalizada || !this.islaFinal) return;

    if (!automatico) {
      for (const p of this.preguntas) {
        if (p.tipo !== 'ordenar' && !this.respuestas[p.id]) {
          this.aviso = 'Responde todas las preguntas antes de entregar la prueba.';
          return;
        }
      }
    }

    this.detenerControl();

    let correctas = 0;
    for (const p of this.preguntas) {
      if (p.tipo === 'ordenar') {
        const lista = this.ordenes[p.id] ?? [];
        const secuencia = lista.map((item) => item.numeroCorrecto).join(',');
        const esperada = lista.map((_, idx) => idx + 1).join(',');
        if (secuencia === esperada) {
          correctas++;
        }
      } else if (this.respuestas[p.id] === p.correcta) {
        correctas++;
      }
    }

    const nota =
      this.preguntas.length > 0 ? Math.round((correctas / this.preguntas.length) * 100) / 10 : 0;

    const usuario = this.sesion.obtenerUsuario();
    if (usuario) {
      const nuevoIntento: Omit<Intento, 'id'> = {
        usuarioId: usuario.id,
        islaId: this.islaFinal.id,
        nota,
        fecha: new Date().toLocaleString('es-EC'),
        cambiosPestana: this.cambiosPestana,
        comentarioDocente: '',
      };
      await this.bd.guardarIntento(nuevoIntento);
      this.intentoPrevio = { id: 0, ...nuevoIntento };
    }

    this.finalizada = true;
    this.iniciada = false;
    this.cdr.detectChanges();
  }

  private detenerControl(): void {
    if (this.temporizador) {
      clearInterval(this.temporizador);
      this.temporizador = null;
    }
    document.removeEventListener('visibilitychange', this.manejadorVisibilidad);
  }

  volverAlMapa(): void {
    void this.router.navigateByUrl('/mapa', { replaceUrl: true });
  }
}
