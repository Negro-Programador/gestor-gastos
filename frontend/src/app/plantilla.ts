import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './auth/auth.service';
import { Icono, NombreIcono } from './compartido/icono';

interface Enlace {
  ruta: string;
  nombre: string;
  icono: NombreIcono;
}

/** Navegación de las vistas protegidas: lateral en computador e inferior en celular. */
@Component({
  selector: 'app-plantilla',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icono],
  host: { class: 'block min-h-screen md:flex' },
  template: `
    <aside class="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
      <p class="mb-6 px-3 text-lg font-bold">Control de gastos</p>
      <nav class="flex flex-col gap-1" aria-label="Principal">
        @for (e of enlaces; track e.ruta) {
          <a [routerLink]="e.ruta" routerLinkActive="bg-emerald-50 font-medium !text-emerald-800" ariaCurrentWhenActive="page"
            [routerLinkActiveOptions]="{ exact: e.ruta === '/' }"
            class="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">
            <app-icono [nombre]="e.icono" />{{ e.nombre }}
          </a>
        }
      </nav>
      <button type="button" class="mt-auto flex items-center gap-3 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100"
        (click)="auth.cerrarSesion()">
        <app-icono nombre="salir" />Cerrar sesión
      </button>
    </aside>

    <header class="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
      <span class="font-bold">Control de gastos</span>
      <button type="button" class="p-1 text-slate-600" aria-label="Cerrar sesión" (click)="auth.cerrarSesion()">
        <app-icono nombre="salir" />
      </button>
    </header>

    <main class="mx-auto w-full max-w-5xl min-w-0 p-4 pb-28 md:p-8">
      <router-outlet />
    </main>

    <nav class="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 items-center border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Principal">
      @for (e of enlaces; track e.ruta; let i = $index) {
        @if (i === 2) {
          <a routerLink="/movimientos/nuevo" aria-label="Nuevo movimiento"
            class="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-700 text-white">
            <app-icono nombre="mas" />
          </a>
        }
        <a [routerLink]="e.ruta" routerLinkActive="font-medium !text-emerald-700" ariaCurrentWhenActive="page"
          [routerLinkActiveOptions]="{ exact: true }" class="flex flex-col items-center gap-0.5 py-2 text-[11px] text-slate-500">
          <app-icono [nombre]="e.icono" />{{ e.nombre }}
        </a>
      }
    </nav>
  `,
})
export class Plantilla {
  protected readonly auth = inject(AuthService);
  protected readonly enlaces: Enlace[] = [
    { ruta: '/', nombre: 'Inicio', icono: 'inicio' },
    { ruta: '/movimientos', nombre: 'Movimientos', icono: 'movimientos' },
    { ruta: '/presupuestos', nombre: 'Presupuestos', icono: 'presupuestos' },
    { ruta: '/categorias', nombre: 'Categorías', icono: 'categorias' },
  ];
}
