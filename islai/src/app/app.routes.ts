import type { Routes } from '@angular/router';

export const routes: Routes = [
  // Al abrir la app se muestra el inicio de sesión
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./paginas/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'registro',
    loadComponent: () => import('./paginas/registro/registro.page').then((m) => m.RegistroPage),
  },
  {
    path: 'mapa',
    loadComponent: () => import('./paginas/mapa/mapa.page').then((m) => m.MapaPage),
  },
  {
    path: 'isla/:id',
    loadComponent: () => import('./paginas/isla/isla.page').then((m) => m.IslaPage),
  },
  {
    path: 'cuestionario/:id',
    loadComponent: () => import('./paginas/cuestionario/cuestionario.page').then((m) => m.CuestionarioPage),
  },
  {
    path: 'prueba-final',
    loadComponent: () => import('./paginas/prueba-final/prueba-final.page').then((m) => m.PruebaFinalPage),
  },
  {
    path: 'docente',
    loadComponent: () => import('./paginas/docente/docente.page').then((m) => m.DocentePage),
  },
  {
    path: 'ajustes',
    loadComponent: () => import('./paginas/ajustes/ajustes.page').then((m) => m.AjustesPage),
  },
  // Cualquier ruta que no exista vuelve al login
  {
    path: '**',
    redirectTo: 'login',
  },
];
