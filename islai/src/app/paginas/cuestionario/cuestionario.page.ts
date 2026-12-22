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
  IonRadio,
  IonRadioGroup,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import {
  arrowDownOutline,
  arrowUpOutline,
  checkmarkDoneOutline,
  mapOutline,
  refreshOutline,
} from 'ionicons/icons';
import { Isla } from '../../models/isla.model';
import { Pregunta } from '../../models/pregunta.model';
import { BaseDatosService } from '../../services/base-datos';
import { SesionService } from '../../services/sesion';

interface PasoOrden {
  numeroCorrecto: number;
  texto: string;
}

@Component({
  selector: 'app-cuestionario',
  templateUrl: './cuestionario.page.html',
  styleUrls: ['./cuestionario.page.scss'],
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
    IonRadio,
    IonRadioGroup,
    IonTitle,
    IonToolbar,
  ],
})
export class CuestionarioPage {
  readonly checkmarkDoneOutline = checkmarkDoneOutline;
  readonly refreshOutline = refreshOutline;
  readonly mapOutline = mapOutline;
  readonly arrowUpOutline = arrowUpOutline;
  readonly arrowDownOutline = arrowDownOutline;

  isla: Isla | null = null;
  preguntas: Pregunta[] = [];
  respuestas: Record<number, string> = {};
  ordenes: Record<number, PasoOrden[]> = {};
  error = '';
  enviado = false;
  notaFinal = 0;
  aciertos = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bd: BaseDatosService,
    private sesion: SesionService,
    private cdr: ChangeDetectorRef,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    const usuario = await this.sesion.restaurarSesion();
    if (!usuario) {
      void this.router.navigateByUrl('/login', { replaceUrl: true });
      return;
    }

    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.isla = await this.bd.obtenerIslaPorId(id);
    if (!this.isla) {
      void this.router.navigateByUrl('/mapa', { replaceUrl: true });
      return;
    }

    this.preguntas = await this.bd.obtenerPreguntasPorIsla(id);
    this.reiniciar();
    this.cdr.detectChanges();
  }

  reiniciar(): void {
    this.respuestas = {};
    this.ordenes = {};
    this.error = '';
    this.enviado = false;
    this.notaFinal = 0;
    this.aciertos = 0;

    for (const p of this.preguntas) {
      if (p.tipo === 'ordenar') {
        this.ordenes[p.id] = this.crearPasosDesordenados(p);
      }
    }
  }

  private crearPasosDesordenados(p: Pregunta): PasoOrden[] {
    const pasos: PasoOrden[] = [];
    if (p.opcionA.trim()) pasos.push({ numeroCorrecto: 1, texto: p.opcionA });
    if (p.opcionB.trim()) pasos.push({ numeroCorrecto: 2, texto: p.opcionB });
    if (p.opcionC.trim()) pasos.push({ numeroCorrecto: 3, texto: p.opcionC });
    if (p.opcionD.trim()) pasos.push({ numeroCorrecto: 4, texto: p.opcionD });

    // Invierte los pasos para que el estudiante los ordene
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

  async enviar(): Promise<void> {
    this.error = '';

    if (this.preguntas.length === 0 || !this.isla) {
      return;
    }

    for (const p of this.preguntas) {
      if (p.tipo !== 'ordenar' && !this.respuestas[p.id]) {
        this.error = 'Responde todas las preguntas antes de enviar.';
        return;
      }
    }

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

    this.aciertos = correctas;
    this.notaFinal = Math.round((correctas / this.preguntas.length) * 100) / 10;
    this.enviado = true;

    const usuario = this.sesion.obtenerUsuario();
    if (usuario) {
      await this.bd.guardarIntento({
        usuarioId: usuario.id,
        islaId: this.isla.id,
        nota: this.notaFinal,
        fecha: new Date().toLocaleString('es-EC'),
        cambiosPestana: 0,
        comentarioDocente: '',
      });
    }
    this.cdr.detectChanges();
  }

  volverAlMapa(): void {
    void this.router.navigateByUrl('/mapa', { replaceUrl: true });
  }
}
