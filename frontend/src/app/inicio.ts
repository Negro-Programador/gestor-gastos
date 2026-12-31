import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from './auth/auth.service';
import { GastosService, Resumen, fechaIso, mensajeError } from './gastos/gastos.service';
import { Presupuesto, PresupuestosService } from './gastos/presupuestos.service';
import { Graficas } from './graficas/graficas';

@Component({
  selector: 'app-inicio',
  imports: [CurrencyPipe, RouterLink, Graficas],
  template: `
    <h1 class="text-2xl font-bold">Hola, {{ auth.usuario()?.nombre }}</h1>
    <p class="mb-4 text-slate-500">Resumen del mes actual</p>

    @if (error()) {
      <p role="alert" class="rounded-lg bg-red-50 p-3 text-red-700">{{ error() }}</p>
    }
    @if (resumen(); as r) {
      <div class="grid gap-3 sm:grid-cols-3">
        <div class="rounded-xl bg-white p-4 shadow">
          <p class="text-sm text-slate-500">Ingresos</p>
          <p class="text-xl font-bold text-emerald-700">{{ r.ingresos | currency: 'COP' : '$' : '1.0-2' }}</p>
        </div>
        <div class="rounded-xl bg-white p-4 shadow">
          <p class="text-sm text-slate-500">Gastos</p>
          <p class="text-xl font-bold text-red-700">{{ r.gastos | currency: 'COP' : '$' : '1.0-2' }}</p>
        </div>
        <div class="rounded-xl bg-white p-4 shadow">
          <p class="text-sm text-slate-500">Saldo</p>
          <p class="text-xl font-bold">{{ r.saldo | currency: 'COP' : '$' : '1.0-2' }}</p>
        </div>
      </div>
    }
    @for (p of alertas(); track p.id) {
      <p role="status" class="mt-3 rounded-lg p-3" [class]="p.estado === 'SUPERADO' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'">
        {{ p.estado === 'SUPERADO' ? 'Superaste el presupuesto de' : 'Estás cerca del límite de' }} {{ p.categoria }} ({{ p.porcentaje }} %).
        <a routerLink="/presupuestos" class="underline">Ver presupuestos</a>
      </p>
    }
    <a routerLink="/movimientos/nuevo" class="mt-4 inline-block rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">
      Registrar movimiento
    </a>
    @defer {
      <app-graficas />
    } @placeholder {
      <p class="mt-4 text-slate-500">Cargando gráficas…</p>
    }
  `,
})
export class Inicio {
  protected readonly auth = inject(AuthService);
  protected readonly resumen = signal<Resumen | null>(null);
  protected readonly error = signal('');
  protected readonly alertas = signal<Presupuesto[]>([]);

  constructor() {
    const hoy = new Date();
    // Si presupuestos no responde, el resumen se muestra igual, sin alertas.
    inject(PresupuestosService)
      .listar(fechaIso(hoy).slice(0, 7))
      .subscribe({
        next: (lista) => this.alertas.set(lista.filter((p) => p.estado !== 'NORMAL')),
        error: () => this.alertas.set([]),
      });
    inject(GastosService)
      .resumen({
        desde: fechaIso(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
        hasta: fechaIso(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)),
      })
      .subscribe({
        next: (r) => this.resumen.set(r),
        error: (e) => this.error.set(mensajeError(e)),
      });
  }
}
