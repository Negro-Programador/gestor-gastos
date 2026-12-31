import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Categoria, GastosService, fechaIso, mensajeError } from './gastos.service';
import { Presupuesto, PresupuestosService } from './presupuestos.service';

@Component({
  selector: 'app-presupuestos',
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Presupuestos</h1>
      <label class="text-sm">Mes
        <input type="month" [value]="mes()" (change)="cambiarMes($event)" class="ml-2 rounded-lg border border-slate-300 bg-white p-2" />
      </label>
    </div>

    <form [formGroup]="formulario" (ngSubmit)="guardar()" class="mb-4 flex flex-wrap items-end gap-2">
      <label class="min-w-0 flex-1 text-sm">Categoría
        <select formControlName="categoriaId" class="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2">
          <option [ngValue]="0" disabled>Selecciona una</option>
          @for (c of categorias(); track c.id) {
            <option [ngValue]="c.id">{{ c.nombre }}</option>
          }
        </select>
      </label>
      <label class="text-sm">Límite
        <input type="number" formControlName="limite" min="0.01" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" />
      </label>
      <button type="submit" [disabled]="formulario.invalid" class="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
        {{ editando() ? 'Guardar cambios' : 'Agregar' }}
      </button>
      @if (editando()) {
        <button type="button" class="px-2 py-2 underline" (click)="cancelar()">Cancelar</button>
      }
    </form>

    @if (error()) {
      <p role="alert" class="mb-3 rounded-lg bg-red-50 p-3 text-red-700">{{ error() }}</p>
    }

    <ul class="space-y-3">
      @for (p of presupuestos(); track p.id) {
        <li class="rounded-xl bg-white p-4 shadow">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-medium">{{ p.categoria }}</span>
            <span class="flex gap-3 text-sm">
              <button type="button" class="text-emerald-700 underline" (click)="editar(p)">Editar</button>
              @if (porBorrar() === p.id) {
                <button type="button" class="font-bold text-red-700 underline" (click)="eliminar(p)">Confirmar</button>
                <button type="button" class="underline" (click)="porBorrar.set(null)">No</button>
              } @else {
                <button type="button" class="text-red-700 underline" (click)="porBorrar.set(p.id)">Eliminar</button>
              }
            </span>
          </div>
          <p class="text-sm text-slate-500">
            {{ p.gastado | currency: 'COP' : '$' : '1.0-2' }} de {{ p.limite | currency: 'COP' : '$' : '1.0-2' }} ({{ p.porcentaje }} %)
          </p>
          <div class="my-1 h-2 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin="0" aria-valuemax="100"
            [attr.aria-valuenow]="p.porcentaje < 100 ? p.porcentaje : 100" [attr.aria-label]="'Uso de ' + p.categoria">
            <div class="h-full rounded-full" [class]="p.estado === 'SUPERADO' ? 'bg-red-600' : p.estado === 'CERCA' ? 'bg-amber-500' : 'bg-emerald-600'"
              [style.width.%]="p.porcentaje < 100 ? p.porcentaje : 100"></div>
          </div>
          @if (p.estado === 'SUPERADO') {
            <p class="text-sm font-bold text-red-700">Superaste el presupuesto.</p>
          } @else if (p.estado === 'CERCA') {
            <p class="text-sm font-bold text-amber-700">Estás cerca del límite.</p>
          }
        </li>
      } @empty {
        <li class="rounded-xl bg-white p-4 text-slate-500">No hay presupuestos para este mes.</li>
      }
    </ul>
  `,
})
export class Presupuestos {
  private readonly api = inject(PresupuestosService);

  protected readonly mes = signal(fechaIso(new Date()).slice(0, 7));
  protected readonly presupuestos = signal<Presupuesto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly editando = signal<number | null>(null);
  protected readonly porBorrar = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    categoriaId: [0, Validators.min(1)],
    limite: [null as number | null, [Validators.required, Validators.min(0.01)]],
  });

  constructor() {
    inject(GastosService)
      .categorias()
      .subscribe({
        next: (lista) => this.categorias.set(lista),
        error: (e) => this.error.set(mensajeError(e)),
      });
    this.cargar();
  }

  protected cambiarMes(evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value;
    if (valor) {
      this.mes.set(valor);
      this.cancelar();
      this.cargar();
    }
  }

  protected editar(p: Presupuesto): void {
    this.editando.set(p.id);
    this.formulario.setValue({ categoriaId: p.categoriaId, limite: p.limite });
    this.formulario.controls.categoriaId.disable();
  }

  protected cancelar(): void {
    this.editando.set(null);
    this.formulario.controls.categoriaId.enable();
    this.formulario.reset();
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      return;
    }
    this.error.set('');
    const { categoriaId, limite } = this.formulario.getRawValue();
    const id = this.editando();
    const peticion = id
      ? this.api.cambiarLimite(id, limite!)
      : this.api.crear({ categoriaId, mes: this.mes(), limite: limite! });
    peticion.subscribe({
      next: () => {
        this.cancelar();
        this.cargar();
      },
      error: (e) => this.error.set(mensajeError(e)),
    });
  }

  protected eliminar(p: Presupuesto): void {
    this.porBorrar.set(null);
    this.api.eliminar(p.id).subscribe({
      next: () => this.cargar(),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }

  private cargar(): void {
    this.error.set('');
    this.presupuestos.set([]);
    this.api.listar(this.mes()).subscribe({
      next: (lista) => this.presupuestos.set(lista),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }
}