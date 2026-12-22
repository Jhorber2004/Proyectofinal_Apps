import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { checkmarkCircleOutline } from 'ionicons/icons';
import { AjustesService } from '../../services/ajustes';
import { SesionService } from '../../services/sesion';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
    IonBackButton,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonTitle,
    IonToolbar,
  ],
})
export class RegistroPage {
  readonly checkmarkCircleOutline = checkmarkCircleOutline;

  nombre = '';
  correo = '';
  contrasena = '';
  confirmar = '';
  error = '';
  guardando = false;

  constructor(
    private sesion: SesionService,
    private ajustes: AjustesService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  async registrar(): Promise<void> {
    this.error = '';

    if (!this.nombre.trim() || !this.correo.trim() || !this.contrasena.trim()) {
      this.error = 'Completa todos los campos obligatorios.';
      return;
    }

    if (this.contrasena.length < 4) {
      this.error = 'La contraseña debe tener al menos 4 caracteres.';
      return;
    }

    if (this.contrasena !== this.confirmar) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }

    this.guardando = true;
    try {
      const res = await this.sesion.registrarEstudiante(
        this.nombre,
        this.correo,
        this.contrasena,
      );
      if (!res.ok || !res.usuario) {
        this.error = res.mensaje;
        return;
      }
      await this.ajustes.cargarParaUsuario(res.usuario.id);
      void this.router.navigateByUrl('/mapa', { replaceUrl: true });
    } finally {
      this.guardando = false;
      this.cdr.detectChanges();
    }
  }
}
