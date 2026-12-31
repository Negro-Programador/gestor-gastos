import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Icono } from '../compartido/icono';
import { Categoria, GastosService, Movimiento, Tipo, mensajeError } from './gastos.service';

@Component({
  selector: 'app-movimientos',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe, Icono],
  template: `
    <div class="mb-4 flex items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Movimientos</h1>
      <a routerLink="/movimientos/nuevo" class="boton"><app-icono nombre="mas" />Nuevo</a>
    </div>

    <form [formGroup]="filtro" (ngSubmit)="cargar()" class="tarjeta mb-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
      <label class="min-w-0 text-sm">Desde
        <input type="date" formControlName="desde" class="campo" />
      </label>
      <label class="min-w-0 text-sm">Hasta
        <input type="date" formControlName="hasta" class="campo" />
      </label>
      <label class="min-w-0 text-sm">Categoría
        <select formControlName="categoriaId" class="campo">
          <option [ngValue]="0">Todas</option>
          @for (c of categorias(); track c.id) {
            <option [ngValue]="c.id">{{ c.nombre }}</option>
          }
        </select>
      </label>
      <button type="submit" class="boton-suave self-end">Filtrar</button>
    </form>

    <div class="mb-3 flex flex-wrap items-center gap-2">
      <input type="search" aria-label="Buscar por descripción o categoría" placeholder="Buscar"
        class="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white p-2" (input)="buscar($event)" />
      <div class="flex gap-1" role="group" aria-label="Tipo de movimiento">
        @for (t of tipos; track t.valor) {
          <button type="button" class="boton-suave" [class]="tipo() === t.valor ? '!border-emerald-700 !bg-emerald-50 font-medium' : ''"
            [attr.aria-pressed]="tipo() === t.valor" (click)="tipo.set(t.valor)">{{ t.nombre }}</button>
        }
      </div>
    </div>

    @if (error()) {
      <p role="alert" class="aviso-error mb-3">{{ error() }}</p>
    }

    <ul class="tarjeta divide-y divide-slate-100 !py-1">
      @for (m of visibles(); track m.id) {
        <li>
          <button type="button" class="flex w-full items-center justify-between gap-3 py-3 text-left"
            [attr.aria-expanded]="abierto() === m.id" (click)="alternar(m.id)">
            <span class="min-w-0">
              <span class="block truncate font-medium">{{ m.descripcion || m.categoria }}</span>
              <span class="block text-sm text-slate-500">{{ m.fecha | date: 'd MMM yyyy' }} · {{ m.categoria }}</span>
            </span>
            <span class="shrink-0 font-bold" [class]="m.tipo === 'GASTO' ? 'text-red-700' : 'text-emerald-700'">
              {{ m.tipo === 'GASTO' ? '-' : '+' }}{{ m.monto | currency: 'COP' : '$' : '1.0-2' }}
            </span>
          </button>
          @if (abierto() === m.id) {
            <div class="flex justify-end gap-2 pb-3">
              <a [routerLink]="['/movimientos', m.id]" class="boton-suave">Editar</a>
              @if (porBorrar() === m.id) {
                <button type="button" class="boton !bg-red-700" (click)="eliminar(m)">Confirmar</button>
                <button type="button" class="boton-suave" (click)="porBorrar.set(null)">No</button>
              } @else {
                <button type="button" class="boton-suave !text-red-700" (click)="porBorrar.set(m.id)">Eliminar</button>
              }
            </div>
          }
        </li>
      } @empty {
        <li class="py-3 text-slate-500">No hay movimientos para mostrar.</li>
      }
    </ul>
    @if (visibles().length) {
      <p class="mt-2 text-sm text-slate-500">Toca un movimiento para editarlo o eliminarlo.</p>
    }
  `,
})
export class Movimientos {
  private readonly gastos = inject(GastosService);

  protected readonly tipos: { valor: Tipo | ''; nombre: string }[] = [
    { valor: '', nombre: 'Todos' },
    { valor: 'GASTO', nombre: 'Gastos' },
    { valor: 'INGRESO', nombre: 'Ingresos' },
  ];
  private readonly movimientos = signal<Movimiento[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly tipo = signal<Tipo | ''>('');
  private readonly texto = signal('');
  protected readonly abierto = signal<number | null>(null);
  protected readonly porBorrar = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly filtro = inject(NonNullableFormBuilder).group({ desde: '', hasta: '', categoriaId: 0 });

  protected readonly visibles = computed(() => {
    const texto = this.texto().trim().toLocaleLowerCase('es');
    return this.movimientos().filter(
      (m) =>
        (!this.tipo() || m.tipo === this.tipo()) &&
        `${m.descripcion ?? ''} ${m.categoria}`.toLocaleLowerCase('es').includes(texto),
    );
  });

  constructor() {
    this.gastos.categorias().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: (e) => this.error.set(mensajeError(e)),
    });
    this.cargar();
  }

  protected buscar(evento: Event): void {
    this.texto.set((evento.target as HTMLInputElement).value);
  }

  protected alternar(id: number): void {
    this.porBorrar.set(null);
    this.abierto.set(this.abierto() === id ? null : id);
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
