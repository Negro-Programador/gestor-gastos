import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Categoria, GastosService, Movimiento, mensajeError } from './gastos.service';

@Component({
  selector: 'app-movimientos',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="mb-4 flex items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Movimientos</h1>
      <a routerLink="/movimientos/nuevo" class="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">Nuevo</a>
    </div>

    <form [formGroup]="filtro" (ngSubmit)="cargar()" class="mb-4 grid gap-2 sm:grid-cols-4">
      <label class="text-sm">Desde
        <input type="date" formControlName="desde" class="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" />
      </label>
      <label class="text-sm">Hasta
        <input type="date" formControlName="hasta" class="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" />
      </label>
      <label class="text-sm">Categoría
        <select formControlName="categoriaId" class="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2">
          <option [ngValue]="0">Todas</option>
          @for (c of categorias(); track c.id) {
            <option [ngValue]="c.id">{{ c.nombre }}</option>
          }
        </select>
      </label>
      <button type="submit" class="self-end rounded-lg border border-emerald-700 p-2 text-emerald-700">Filtrar</button>
    </form>

    @if (error()) {
      <p role="alert" class="mb-3 rounded-lg bg-red-50 p-3 text-red-700">{{ error() }}</p>
    }

    <ul class="divide-y divide-slate-200 rounded-xl bg-white shadow">
      @for (m of movimientos(); track m.id) {
        <li class="flex flex-wrap items-center justify-between gap-3 p-3">
          <div>
            <p class="font-medium">{{ m.categoria }}</p>
            <p class="text-sm text-slate-500">{{ m.fecha | date: 'dd/MM/yyyy' }} {{ m.descripcion }}</p>
          </div>
          <div class="flex items-center gap-3 text-sm">
            <span class="text-base font-bold" [class]="m.tipo === 'GASTO' ? 'text-red-700' : 'text-emerald-700'">
              {{ m.tipo === 'GASTO' ? '-' : '+' }}{{ m.monto | currency: 'COP' : '$' : '1.0-2' }}
            </span>
            <a [routerLink]="['/movimientos', m.id]" class="text-emerald-700 underline">Editar</a>
            @if (porBorrar() === m.id) {
              <button type="button" class="font-bold text-red-700 underline" (click)="eliminar(m)">Confirmar</button>
              <button type="button" class="underline" (click)="porBorrar.set(null)">No</button>
            } @else {
              <button type="button" class="text-red-700 underline" (click)="porBorrar.set(m.id)">Eliminar</button>
            }
          </div>
        </li>
      } @empty {
        <li class="p-3 text-slate-500">No hay movimientos para mostrar.</li>
      }
    </ul>
  `,
})
export class Movimientos {
  private readonly gastos = inject(GastosService);

  protected readonly movimientos = signal<Movimiento[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly porBorrar = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly filtro = inject(NonNullableFormBuilder).group({ desde: '', hasta: '', categoriaId: 0 });

  constructor() {
    this.gastos.categorias().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: (e) => this.error.set(mensajeError(e)),
    });
    this.cargar();
  }

  protected cargar(): void {
    this.error.set('');
    this.gastos.movimientos(this.filtro.getRawValue()).subscribe({
      next: (lista) => this.movimientos.set(lista),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }

  protected eliminar(movimiento: Movimiento): void {
    this.porBorrar.set(null);
    this.gastos.eliminarMovimiento(movimiento.id).subscribe({
      next: () => this.cargar(),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }
}
