import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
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
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/angular';
import { contrastOutline, logOutOutline } from 'ionicons/icons';
import { Ajustes } from '../../models/ajustes.model';
import { Usuario } from '../../models/usuario.model';
import { AjustesService } from '../../services/ajustes';
import { SesionService } from '../../services/sesion';

@Component({
  selector: 'app-ajustes',
  templateUrl: './ajustes.page.html',
  styleUrls: ['./ajustes.page.scss'],
  imports: [
    FormsModule,
    IonBackButton,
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
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToggle,
    IonToolbar,
  ],
})
export class AjustesPage {
  readonly contrastOutline = contrastOutline;
  readonly logOutOutline = logOutOutline;

  usuario: Usuario | null = null;
  modoOscuro = false;
  tamanoLetra: Ajustes['tamanoLetra'] = 'normal';
  tipoLetra = 'sans';
  guardado = false;

  constructor(
    private sesion: SesionService,
    private ajustes: AjustesService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  async ionViewWillEnter(): Promise<void> {
    this.usuario = await this.sesion.restaurarSesion();
    if (!this.usuario) {
      void this.router.navigateByUrl('/login', { replaceUrl: true });
      return;
    }

    const actuales = await this.ajustes.cargarParaUsuario(this.usuario.id);
    this.modoOscuro = actuales.tema === 'oscuro';
    this.tamanoLetra = actuales.tamanoLetra;
    this.tipoLetra = actuales.tipoLetra;
    this.cdr.detectChanges();
  }

  get rutaVolver(): string {
    return this.usuario?.rol === 'docente' ? '/docente' : '/mapa';
  }

  async actualizar(): Promise<void> {
    if (!this.usuario) return;
    await this.ajustes.guardar({
      usuarioId: this.usuario.id,
      tema: this.modoOscuro ? 'oscuro' : 'claro',
      tamanoLetra: this.tamanoLetra,
      tipoLetra: this.tipoLetra,
    });
    this.guardado = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.guardado = false;
      this.cdr.detectChanges();
    }, 2000);
  }

  async botonAlternarTema(): Promise<void> {
    this.modoOscuro = !this.modoOscuro;
    await this.actualizar();
  }

  cerrarSesion(): void {
    this.sesion.cerrarSesion();
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
