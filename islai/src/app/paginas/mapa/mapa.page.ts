import { ChangeDetectorRef, Component } from '@angular/core';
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
  IonHeader,
  IonIcon,
  IonProgressBar,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { contrastOutline, ribbonOutline, settingsOutline } from 'ionicons/icons';
import { TarjetaIslaComponent } from '../../components/tarjeta-isla/tarjeta-isla.component';
import { Isla } from '../../models/isla.model';
import { Intento } from '../../models/pregunta.model';
import { Usuario } from '../../models/usuario.model';
import { AjustesService } from '../../services/ajustes';
import { BaseDatosService } from '../../services/base-datos';
import { SesionService } from '../../services/sesion';

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  imports: [
    RouterLink,
    TarjetaIslaComponent,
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
    IonProgressBar,
    IonTitle,
    IonToolbar,
  ],
})
export class MapaPage {
  readonly contrastOutline = contrastOutline;
  readonly settingsOutline = settingsOutline;
  readonly ribbonOutline = ribbonOutline;

  usuario: Usuario | null = null;
  islas: Isla[] = [];
  intentos: Intento[] = [];

  constructor(
    private bd: BaseDatosService,
    private sesion: SesionService,
    private ajustes: AjustesService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  // Se ejecuta cada vez que el estudiante entra o vuelve al mapa
  async ionViewWillEnter(): Promise<void> {
    this.usuario = await this.sesion.restaurarSesion();
    if (!this.usuario) {
      void this.router.navigateByUrl('/login', { replaceUrl: true });
      return;
    }

    await this.ajustes.cargarParaUsuario(this.usuario.id);
    this.islas = await this.bd.obtenerIslas();
    this.intentos = await this.bd.obtenerIntentosPorUsuario(this.usuario.id);
    this.cdr.detectChanges();
  }

  mejorNota(islaId: number): number | null {
    const deEstaIsla = this.intentos.filter((i) => i.islaId === islaId);
    if (deEstaIsla.length === 0) return null;
    return Math.max(...deEstaIsla.map((i) => i.nota));
  }

  estaAprobada(islaId: number): boolean {
    const nota = this.mejorNota(islaId);
    return nota !== null && nota >= 7;
  }

  // La primera isla siempre está abierta; las demás se abren al aprobar la anterior con >= 7
  estaDesbloqueada(indice: number): boolean {
    if (indice === 0) return true;
    const islaAnterior = this.islas[indice - 1];
    return islaAnterior ? this.estaAprobada(islaAnterior.id) : false;
  }

  get totalAprobadas(): number {
    return this.islas.filter((isla) => this.estaAprobada(isla.id)).length;
  }

  get porcentajeProgreso(): number {
    if (this.islas.length === 0) return 0;
    return this.totalAprobadas / this.islas.length;
  }

  get cursoCompletado(): boolean {
    return this.islas.length > 0 && this.totalAprobadas === this.islas.length;
  }

  abrirIsla(isla: Isla): void {
    void this.router.navigate(['/isla', isla.id]);
  }

  async alternarTema(): Promise<void> {
    if (this.usuario) {
      await this.ajustes.alternarTema(this.usuario.id);
    }
  }
}
