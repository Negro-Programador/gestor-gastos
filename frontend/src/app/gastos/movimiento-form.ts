import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Categoria, GastosService, Tipo, fechaIso, mensajeError } from './gastos.service';

/** Crear y editar comparten formulario; con un id en la ruta, edita. */
@Component({
  selector: 'app-movimiento-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h1 class="mb-4 text-center text-2xl font-bold">{{ id ? 'Editar movimiento' : 'Nuevo movimiento' }}</h1>

    @if (sinCategorias()) {
      <p class="mx-auto mb-3 max-w-md rounded-lg bg-amber-50 p-3">
        Primero <a routerLink="/categorias" class="underline">crea una categoría</a>.
      </p>
    }

    <form [formGroup]="formulario" (ngSubmit)="guardar()" novalidate class="tarjeta mx-auto max-w-md space-y-4">
      <fieldset class="grid grid-cols-2 gap-2 text-center">
        <legend class="sr-only">Tipo</legend>
        <label>
          <input type="radio" formControlName="tipo" value="GASTO" class="peer sr-only" />
          <span class="chip block !rounded-lg">Gasto</span>
        </label>
        <label>
          <input type="radio" formControlName="tipo" value="INGRESO" class="peer sr-only" />
          <span class="chip block !rounded-lg">Ingreso</span>
        </label>
      </fieldset>

      <label class="block text-center text-sm text-slate-500">Monto
        <input type="number" inputmode="decimal" formControlName="monto" min="0.01" step="0.01" placeholder="0"
          class="campo text-center !text-3xl font-bold text-slate-800" />
        @if (invalido('monto')) { <span class="text-red-600">El monto debe ser mayor que cero.</span> }
      </label>

      <fieldset>
        <legend class="mb-2 text-sm font-medium">Categoría</legend>
        <div class="flex flex-wrap gap-2">
          @for (c of categorias(); track c.id) {
            <label>
              <input type="radio" formControlName="categoriaId" [value]="c.id" class="peer sr-only" />
              <span class="chip block">{{ c.nombre }}</span>
            </label>
          }
          <a routerLink="/categorias" class="chip border-dashed">+ Nueva</a>
        </div>
        @if (invalido('categoriaId')) { <span class="text-sm text-red-600">Selecciona una categoría.</span> }
      </fieldset>

      <label class="block text-sm font-medium">Fecha
        <input type="date" formControlName="fecha" class="campo" />
        @if (invalido('fecha')) { <span class="text-red-600">Elige una fecha.</span> }
      </label>
      <label class="block text-sm font-medium">Descripción (opcional)
        <input formControlName="descripcion" maxlength="120" class="campo" />
      </label>

      @if (error()) {
        <p role="alert" class="aviso-error">{{ error() }}</p>
      }

      <div class="flex gap-3">
        <button type="submit" [disabled]="enviando()" class="boton flex-1">Guardar</button>
        <a routerLink="/movimientos" class="boton-suave">Cancelar</a>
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
