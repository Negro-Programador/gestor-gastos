import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';

import { AuthService } from './auth/auth.service';
import { BarraPresupuesto } from './compartido/barra-presupuesto';
import { Icono } from './compartido/icono';
import { moverMes, primerDia } from './compartido/meses';
import { SelectorMes } from './compartido/selector-mes';
import { GastosService, Movimiento, fechaIso, mensajeError } from './gastos/gastos.service';
import { Presupuesto, PresupuestosService } from './gastos/presupuestos.service';
import { porMes } from './graficas/agregados';
import { Graficas } from './graficas/graficas';

interface Datos {
  movimientos: Movimiento[] | null;
  error: string;
}

const CARGANDO: Datos = { movimientos: null, error: '' };

@Component({
  selector: 'app-inicio',
  imports: [CurrencyPipe, DatePipe, RouterLink, Graficas, SelectorMes, BarraPresupuesto, Icono],
  template: `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Hola, {{ auth.usuario()?.nombre }}</h1>
      <div class="flex flex-wrap items-center gap-2">
        <app-selector-mes [(mes)]="mes" />
        <a routerLink="/movimientos/nuevo" class="boton !hidden md:!inline-flex"><app-icono nombre="mas" />Movimiento</a>
      </div>
    </div>

    @if (datos().error) {
      <p role="alert" class="aviso-error">{{ datos().error }}</p>
    } @else if (datos().movimientos) {
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div class="col-span-2 rounded-2xl bg-emerald-900 p-5 text-white">
          <p class="text-sm text-emerald-200">Saldo del mes</p>
          <p class="text-3xl font-bold break-words">{{ actual().saldo | currency: 'COP' : '$' : '1.0-2' }}</p>
          @if (actual().ingresos > 0) {
            <p class="text-sm text-emerald-200">{{ actual().porcentaje }} % de tus ingresos</p>
          }
        </div>
        <div class="tarjeta min-w-0">
          <p class="text-sm text-slate-500">Ingresos</p>
          <p class="text-lg font-bold break-words text-emerald-700">{{ actual().ingresos | currency: 'COP' : '$' : '1.0-2' }}</p>
        </div>
        <div class="tarjeta min-w-0">
          <p class="text-sm text-slate-500">Gastos</p>
          <p class="text-lg font-bold break-words text-red-700">{{ actual().gastos | currency: 'COP' : '$' : '1.0-2' }}</p>
          @if (variacion() !== null) {
            <p class="text-xs text-slate-500">{{ variacion()! > 0 ? '+' : '' }}{{ variacion() }} % vs. mes anterior</p>
          }
        </div>
      </div>

      @for (p of alertas(); track p.id) {
        <p role="status" class="mt-3 rounded-lg p-3 text-sm" [class]="p.estado === 'SUPERADO' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'">
          {{ p.estado === 'SUPERADO' ? 'Superaste el presupuesto de' : 'Estás cerca del límite de' }} {{ p.categoria }} ({{ p.porcentaje }} %).
        </p>
      }

      <div class="mt-3 grid gap-3 lg:grid-cols-2">
        <section class="tarjeta min-w-0">
          <div class="mb-2 flex items-center justify-between">
            <h2 class="font-bold">Movimientos recientes</h2>
            <a routerLink="/movimientos" class="text-sm text-emerald-700 underline">Ver todos</a>
          </div>
          <ul class="divide-y divide-slate-100">
            @for (m of recientes(); track m.id) {
              <li class="flex items-center justify-between gap-3 py-2">
                <div class="min-w-0">
                  <p class="truncate">{{ m.descripcion || m.categoria }}</p>
                  <p class="text-xs text-slate-500">{{ m.fecha | date: 'd MMM' }} · {{ m.categoria }}</p>
                </div>
                <span class="shrink-0 font-medium" [class]="m.tipo === 'GASTO' ? 'text-red-700' : 'text-emerald-700'">
                  {{ m.tipo === 'GASTO' ? '-' : '+' }}{{ m.monto | currency: 'COP' : '$' : '1.0-2' }}
                </span>
              </li>
            } @empty {
              <li class="py-2 text-slate-500">No hay movimientos este mes.</li>
            }
          </ul>
        </section>

        <section class="tarjeta min-w-0">
          <div class="mb-2 flex items-center justify-between">
            <h2 class="font-bold">Presupuestos</h2>
            <a routerLink="/presupuestos" class="text-sm text-emerald-700 underline">Administrar</a>
          </div>
          <ul class="space-y-3">
            @for (p of presupuestos(); track p.id) {
              <li>
                <div class="mb-1 flex justify-between gap-3 text-sm">
                  <span class="truncate">{{ p.categoria }}</span>
                  <span [class.text-red-700]="p.estado === 'SUPERADO'">{{ p.porcentaje }} %</span>
                </div>
                <app-barra-presupuesto [presupuesto]="p" />
              </li>
            } @empty {
              <li class="text-slate-500">No hay presupuestos para este mes.</li>
            }
          </ul>
        </section>
      </div>

      @defer (on immediate) {
        <app-graficas [movimientos]="datos().movimientos!" [mes]="mes()" />
      } @placeholder {
        <p class="mt-3 text-slate-500">Cargando gráficas…</p>
      }
    } @else {
      <p class="text-slate-500">Cargando…</p>
    }
  `,
})
export class Inicio {
  protected readonly auth = inject(AuthService);
  protected readonly mes = signal(fechaIso(new Date()).slice(0, 7));

  private readonly gastos = inject(GastosService);
  private readonly api = inject(PresupuestosService);
  private readonly mes$ = toObservable(this.mes);

  // Seis meses hasta el elegido: alcanzan para el resumen, la comparación y las gráficas.
  protected readonly datos = toSignal(
    this.mes$.pipe(
      switchMap((mes) => {
        const fin = primerDia(moverMes(mes, 1));
        fin.setDate(0);
        return this.gastos
          .movimientos({ desde: fechaIso(primerDia(moverMes(mes, -5))), hasta: fechaIso(fin) })
          .pipe(
            map((movimientos): Datos => ({ movimientos, error: '' })),
            catchError((e) => of<Datos>({ movimientos: null, error: mensajeError(e) })),
            startWith(CARGANDO),
          );
      }),
    ),
    { initialValue: CARGANDO },
  );

  // Si presupuestos no responde, el resumen se muestra igual.
  protected readonly presupuestos = toSignal(
    this.mes$.pipe(
      switchMap((mes) =>
        this.api.listar(mes).pipe(
          catchError(() => of<Presupuesto[]>([])),
          startWith<Presupuesto[]>([]),
        ),
      ),
    ),
    { initialValue: [] as Presupuesto[] },
  );

  protected readonly alertas = computed(() => this.presupuestos().filter((p) => p.estado !== 'NORMAL'));

  private readonly dosMeses = computed(() => porMes(this.datos().movimientos ?? [], primerDia(this.mes()), 2));

  protected readonly actual = computed(() => {
    const { ingresos, gastos } = this.dosMeses()[1];
    const saldo = ingresos - gastos;
    return { ingresos, gastos, saldo, porcentaje: ingresos ? Math.round((saldo / ingresos) * 100) : 0 };
  });

  protected readonly variacion = computed(() => {
    const [anterior, actual] = this.dosMeses();
    return anterior.gastos ? Math.round(((actual.gastos - anterior.gastos) / anterior.gastos) * 100) : null;
  });

  protected readonly recientes = computed(() =>
    (this.datos().movimientos ?? [])
      .filter((m) => m.fecha.startsWith(this.mes()))
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)
      .slice(0, 5),
  );
}
