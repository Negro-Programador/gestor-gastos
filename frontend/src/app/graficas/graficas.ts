import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { GastosService, Movimiento, fechaIso, mensajeError } from '../gastos/gastos.service';
import { gastosPorCategoria, porMes } from './agregados';

Chart.register(...registerables);

// Azul para ingresos y naranja para gastos en ambas gráficas (par validado para daltonismo).
const INGRESOS = '#257de0';
const GASTOS = '#f47230';

const pesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 2,
});
const compacto = new Intl.NumberFormat('es-CO', { notation: 'compact' });

const barra = { borderRadius: 4, maxBarThickness: 24, borderWidth: 0 };
const rejilla = { color: '#e5e7eb' };

@Component({
  selector: 'app-graficas',
  imports: [BaseChartDirective, CurrencyPipe],
  template: `
    @if (error()) {
      <p role="alert" class="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{{ error() }}</p>
    } @else {
      <section class="mt-4 rounded-xl bg-white p-4 shadow">
        <h2 class="font-bold">Gastos por categoría este mes</h2>
        @if (categorias().length) {
          <div class="relative" [style.height.px]="categorias().length * 40 + 40">
            <canvas baseChart type="bar" [data]="datosCategorias()" [options]="opcionesCategorias"
              role="img" aria-label="Gastos por categoría este mes"></canvas>
          </div>
          <details class="mt-2 text-sm">
            <summary class="cursor-pointer text-slate-500">Ver como tabla</summary>
            <table class="mt-1 w-full">
              <tbody>
                @for (t of categorias(); track t.etiqueta) {
                  <tr>
                    <th scope="row" class="text-left font-normal">{{ t.etiqueta }}</th>
                    <td class="text-right">{{ t.valor | currency: 'COP' : '$' : '1.0-2' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </details>
        } @else {
          <p class="text-slate-500">Aún no hay gastos este mes.</p>
        }
      </section>

      <section class="mt-4 rounded-xl bg-white p-4 shadow">
        <h2 class="font-bold">Ingresos y gastos, últimos 6 meses</h2>
        <div class="relative h-64">
          <canvas baseChart type="bar" [data]="datosMeses()" [options]="opcionesMeses"
            role="img" aria-label="Ingresos y gastos de los últimos seis meses"></canvas>
        </div>
        <details class="mt-2 text-sm">
          <summary class="cursor-pointer text-slate-500">Ver como tabla</summary>
          <table class="mt-1 w-full text-right">
            <thead>
              <tr><th scope="col" class="text-left">Mes</th><th scope="col">Ingresos</th><th scope="col">Gastos</th></tr>
            </thead>
            <tbody>
              @for (m of meses(); track m.clave) {
                <tr>
                  <th scope="row" class="text-left font-normal">{{ m.etiqueta }}</th>
                  <td>{{ m.ingresos | currency: 'COP' : '$' : '1.0-2' }}</td>
                  <td>{{ m.gastos | currency: 'COP' : '$' : '1.0-2' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </details>
      </section>
    }
  `,
})
export class Graficas {
  private readonly hoy = new Date();
  private readonly movimientos = signal<Movimiento[]>([]);
  protected readonly error = signal('');

  protected readonly categorias = computed(() => {
    const mes = fechaIso(this.hoy).slice(0, 7);
    return gastosPorCategoria(this.movimientos().filter((m) => m.fecha.startsWith(mes)));
  });
  protected readonly meses = computed(() => porMes(this.movimientos(), this.hoy));

  protected readonly datosCategorias = computed<ChartConfiguration<'bar'>['data']>(() => ({
    labels: this.categorias().map((t) => t.etiqueta),
    datasets: [{ label: 'Gastos', data: this.categorias().map((t) => t.valor), backgroundColor: GASTOS, ...barra }],
  }));

  protected readonly datosMeses = computed<ChartConfiguration<'bar'>['data']>(() => ({
    labels: this.meses().map((m) => m.etiqueta),
    datasets: [
      { label: 'Ingresos', data: this.meses().map((m) => m.ingresos), backgroundColor: INGRESOS, ...barra },
      { label: 'Gastos', data: this.meses().map((m) => m.gastos), backgroundColor: GASTOS, ...barra },
    ],
  }));

  protected readonly opcionesCategorias: ChartConfiguration<'bar'>['options'] = {
    indexAxis: 'y',
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (c) => pesos.format(c.parsed.x ?? 0) } },
    },
    scales: {
      x: { beginAtZero: true, grid: rejilla, ticks: { callback: (v) => compacto.format(Number(v)) } },
      y: { grid: { display: false } },
    },
  };

  protected readonly opcionesMeses: ChartConfiguration<'bar'>['options'] = {
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'top', align: 'start' },
      tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${pesos.format(c.parsed.y ?? 0)}` } },
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: rejilla, ticks: { callback: (v) => compacto.format(Number(v)) } },
    },
  };

  constructor() {
    const desde = new Date(this.hoy.getFullYear(), this.hoy.getMonth() - 5, 1);
    const hasta = new Date(this.hoy.getFullYear(), this.hoy.getMonth() + 1, 0);
    inject(GastosService)
      .movimientos({ desde: fechaIso(desde), hasta: fechaIso(hasta) })
      .subscribe({
        next: (lista) => this.movimientos.set(lista),
        error: (e) => this.error.set(mensajeError(e)),
      });
  }
}
