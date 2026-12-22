import { Injectable } from '@angular/core';
import { Usuario } from '../models/usuario.model';
import { BaseDatosService } from './base-datos';

@Injectable({
  providedIn: 'root',
})
export class SesionService {
  private readonly claveSesion = 'islai_usuario_id';
  private usuarioActual: Usuario | null = null;

  constructor(private bd: BaseDatosService) {}

  // Restaura la sesión si el usuario ya había iniciado sesión en este dispositivo
  async restaurarSesion(): Promise<Usuario | null> {
    if (this.usuarioActual) {
      return this.usuarioActual;
    }

    const idGuardado = localStorage.getItem(this.claveSesion);
    if (!idGuardado) {
      return null;
    }

    const usuario = await this.bd.buscarUsuarioPorId(Number(idGuardado));
    if (usuario) {
      this.usuarioActual = usuario;
    } else {
      localStorage.removeItem(this.claveSesion);
    }
    return this.usuarioActual;
  }

  async iniciarSesion(correo: string, contrasena: string): Promise<Usuario | null> {
    const usuario = await this.bd.buscarUsuario(correo, contrasena);
    if (usuario) {
      this.usuarioActual = usuario;
      localStorage.setItem(this.claveSesion, String(usuario.id));
    }
    return usuario;
  }

  async registrarEstudiante(
    nombre: string,
    correo: string,
    contrasena: string,
  ): Promise<{ ok: boolean; mensaje: string; usuario?: Usuario }> {
    const resultado = await this.bd.registrarEstudiante(nombre, correo, contrasena);
    if (resultado.ok && resultado.usuario) {
      this.usuarioActual = resultado.usuario;
      localStorage.setItem(this.claveSesion, String(resultado.usuario.id));
    }
    return resultado;
  }

  obtenerUsuario(): Usuario | null {
    return this.usuarioActual;
  }

  cerrarSesion(): void {
    this.usuarioActual = null;
    localStorage.removeItem(this.claveSesion);
  }
}
