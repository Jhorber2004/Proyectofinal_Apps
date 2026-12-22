import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { AjustesService } from './services/ajustes';
import { BaseDatosService } from './services/base-datos';
import { SesionService } from './services/sesion';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  constructor(
    private bd: BaseDatosService,
    private sesion: SesionService,
    private ajustes: AjustesService,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.bd.inicializar();
    const usuario = await this.sesion.restaurarSesion();
    if (usuario) {
      await this.ajustes.cargarParaUsuario(usuario.id);
    }
  }
}
