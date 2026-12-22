import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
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
import { contrastOutline, logInOutline, personAddOutline } from 'ionicons/icons';
import { AjustesService } from '../../services/ajustes';
import { SesionService } from '../../services/sesion';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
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
export class LoginPage implements OnInit {
  readonly contrastOutline = contrastOutline;
  readonly logInOutline = logInOutline;
  readonly personAddOutline = personAddOutline;

  correo = '';
  contrasena = '';
  error = '';
  cargando = false;

  constructor(
    private sesion: SesionService,
    private ajustes: AjustesService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      const usuario = await this.sesion.restaurarSesion();
      if (usuario) {
        await this.ajustes.cargarParaUsuario(usuario.id);
        this.redirigirSegunRol(usuario.rol);
      }
    } catch {
      this.error = 'No se pudo cargar la base de datos local.';
      this.cdr.detectChanges();
    }
  }

  async ingresar(): Promise<void> {
    this.error = '';
    if (!this.correo.trim() || !this.contrasena.trim()) {
      this.error = 'Ingresa tu correo y contraseña.';
      return;
    }

    this.cargando = true;
    try {
      const usuario = await this.sesion.iniciarSesion(this.correo, this.contrasena);
      if (!usuario) {
        this.error = 'Correo o contraseña incorrectos.';
        return;
      }
      await this.ajustes.cargarParaUsuario(usuario.id);
      this.redirigirSegunRol(usuario.rol);
    } catch {
      this.error = 'Ocurrió un error al consultar la base de datos.';
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  async cambiarTema(): Promise<void> {
    await this.ajustes.alternarTema(0);
  }

  private redirigirSegunRol(rol: 'estudiante' | 'docente'): void {
    if (rol === 'docente') {
      void this.router.navigateByUrl('/docente', { replaceUrl: true });
    } else {
      void this.router.navigateByUrl('/mapa', { replaceUrl: true });
    }
  }
}
