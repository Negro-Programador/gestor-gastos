import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './auth/auth.service';

/** Encabezado y navegación de las vistas protegidas. */
@Component({
  selector: 'app-plantilla',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  host: { class: 'block min-h-screen bg-slate-100 text-slate-800' },
  template: `
    <header class="flex flex-wrap items-center justify-between gap-3 bg-emerald-700 p-4 text-white">
      <span class="font-bold">Control de gastos</span>
      <nav class="flex flex-wrap gap-4">
        <a routerLink="/" routerLinkActive="underline" [routerLinkActiveOptions]="{ exact: true }">Inicio</a>
        <a routerLink="/movimientos" routerLinkActive="underline">Movimientos</a>
        <a routerLink="/categorias" routerLinkActive="underline">Categorías</a>
        <a routerLink="/presupuestos" routerLinkActive="underline">Presupuestos</a>
      </nav>
      <button type="button" class="rounded-lg border border-white px-3 py-1" (click)="auth.cerrarSesion()">
        Cerrar sesión
      </button>
    </header>
    <main class="mx-auto max-w-4xl p-4">
      <router-outlet />
    </main>
  `,
})
export class Plantilla {
  protected readonly auth = inject(AuthService);
}
