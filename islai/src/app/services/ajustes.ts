import { Injectable } from '@angular/core';
import { Ajustes } from '../models/ajustes.model';
import { BaseDatosService } from './base-datos';

@Injectable({
  providedIn: 'root',
})
export class AjustesService {
  private ajustesActuales: Ajustes = {
    usuarioId: 0,
    tema: 'claro',
    tamanoLetra: 'normal',
    tipoLetra: 'sans',
  };

  constructor(private bd: BaseDatosService) {}

  obtenerActuales(): Ajustes {
    return { ...this.ajustesActuales };
  }

  async cargarParaUsuario(usuarioId: number): Promise<Ajustes> {
    this.ajustesActuales = await this.bd.obtenerAjustes(usuarioId);
    this.aplicarEnInterfaz(this.ajustesActuales);
    return { ...this.ajustesActuales };
  }

  async guardar(ajustes: Ajustes): Promise<void> {
    this.ajustesActuales = { ...ajustes };
    this.aplicarEnInterfaz(this.ajustesActuales);
    if (ajustes.usuarioId > 0) {
      await this.bd.guardarAjustes(this.ajustesActuales);
    }
  }

  // Botón rápido para alternar entre modo claro y modo oscuro
  async alternarTema(usuarioId: number): Promise<void> {
    const nuevoTema = this.ajustesActuales.tema === 'oscuro' ? 'claro' : 'oscuro';
    await this.guardar({
      ...this.ajustesActuales,
      usuarioId,
      tema: nuevoTema,
    });
  }

  // Aplica los estilos globales en el elemento <html>
  aplicarEnInterfaz(ajustes: Ajustes): void {
    const raiz = document.documentElement;

    // 1. Modo claro / oscuro de Ionic
    raiz.classList.toggle('ion-palette-dark', ajustes.tema === 'oscuro');

    // 2. Tamaño de letra
    const mapaTamanos: Record<Ajustes['tamanoLetra'], string> = {
      pequena: '14px',
      normal: '16px',
      grande: '19px',
    };
    raiz.style.setProperty('--tamano-letra-app', mapaTamanos[ajustes.tamanoLetra]);

    // 3. Tipo de letra (3 estilos claros y legibles)
    const mapaFuentes: Record<string, string> = {
      sans: "'Segoe UI', Roboto, Arial, sans-serif",
      serif: "Georgia, 'Times New Roman', serif",
      mono: "Consolas, 'Courier New', monospace",
    };
    raiz.style.setProperty('--tipo-letra-app', mapaFuentes[ajustes.tipoLetra] ?? mapaFuentes['sans']);
  }
}
