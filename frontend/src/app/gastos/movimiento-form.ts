import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Categoria, GastosService, Tipo, fechaIso, mensajeError } from './gastos.service';

/** Crear y editar comparten formulario; con un id en la ruta, edita. */
@Component({
  selector: 'app-movimiento-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h1 class="mb-4 text-2xl font-bold">{{ id ? 'Editar movimiento' : 'Nuevo movimiento' }}</h1>

    @if (sinCategorias()) {
      <p class="mb-3 rounded-lg bg-amber-50 p-3">
        Primero <a routerLink="/categorias" class="underline">crea una categoría</a>.
      </p>
    }

    <form [formGroup]="formulario" (ngSubmit)="guardar()" novalidate class="max-w-md space-y-3 rounded-xl bg-white p-4 shadow">
      <label class="block text-sm font-medium">Tipo
        <select formControlName="tipo" class="mt-1 w-full rounded-lg border border-slate-300 p-2">
          <option value="GASTO">Gasto</option>
          <option value="INGRESO">Ingreso</option>
        </select>
      </label>
      <label class="block text-sm font-medium">Categoría
        <select formControlName="categoriaId" class="mt-1 w-full rounded-lg border border-slate-300 p-2">
          <option [ngValue]="0" disabled>Selecciona una</option>
          @for (c of categorias(); track c.id) {
            <option [ngValue]="c.id">{{ c.nombre }}</option>
          }
        </select>
        @if (invalido('categoriaId')) { <span class="text-red-600">Selecciona una categoría.</span> }
      </label>
      <label class="block text-sm font-medium">Monto
        <input type="number" formControlName="monto" min="0.01" step="0.01" class="mt-1 w-full rounded-lg border border-slate-300 p-2" />
        @if (invalido('monto')) { <span class="text-red-600">El monto debe ser mayor que cero.</span> }
      </label>
      <label class="block text-sm font-medium">Fecha
        <input type="date" formControlName="fecha" class="mt-1 w-full rounded-lg border border-slate-300 p-2" />
        @if (invalido('fecha')) { <span class="text-red-600">Elige una fecha.</span> }
      </label>
      <label class="block text-sm font-medium">Descripción (opcional)
        <input formControlName="descripcion" maxlength="120" class="mt-1 w-full rounded-lg border border-slate-300 p-2" />
      </label>

      @if (error()) {
        <p role="alert" class="rounded-lg bg-red-50 p-3 text-red-700">{{ error() }}</p>
      }

      <div class="flex gap-3">
        <button type="submit" [disabled]="enviando()" class="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Guardar</button>
        <a routerLink="/movimientos" class="self-center underline">Cancelar</a>
      </div>
    </form>
  `,
})
export class MovimientoForm {
  private readonly gastos = inject(GastosService);
  private readonly router = inject(Router);

  protected readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id')) || undefined;
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly sinCategorias = signal(false);
  protected readonly enviando = signal(false);
  protected readonly error = signal('');
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    tipo: ['GASTO' as Tipo, Validators.required],
    categoriaId: [0, Validators.min(1)],
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
    fecha: [fechaIso(new Date()), Validators.required],
    descripcion: ['', Validators.maxLength(120)],
  });

  constructor() {
    this.gastos.categorias().subscribe({
      next: (lista) => {
        this.categorias.set(lista);
        this.sinCategorias.set(lista.length === 0);
      },
      error: (e) => this.error.set(mensajeError(e)),
    });
    if (this.id) {
      this.gastos.movimiento(this.id).subscribe({
        next: (m) =>
          this.formulario.setValue({
            tipo: m.tipo,
            categoriaId: m.categoriaId,
            monto: m.monto,
            fecha: m.fecha,
            descripcion: m.descripcion ?? '',
          }),
        error: (e) => this.error.set(mensajeError(e)),
      });
    }
  }

  protected invalido(campo: 'categoriaId' | 'monto' | 'fecha'): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && control.touched;
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set('');
    const datos = this.formulario.getRawValue();
    this.gastos.guardarMovimiento({ ...datos, monto: datos.monto! }, this.id).subscribe({
      next: () => void this.router.navigateByUrl('/movimientos'),
      error: (e) => {
        this.enviando.set(false);
        this.error.set(mensajeError(e));
      },
    });
  }
}
