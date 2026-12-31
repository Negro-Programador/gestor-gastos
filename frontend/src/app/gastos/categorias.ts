import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Categoria, GastosService, mensajeError } from './gastos.service';

@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule],
  template: `
    <h1 class="mb-4 text-2xl font-bold">Categorías</h1>

    <form [formGroup]="formulario" (ngSubmit)="guardar()" class="mb-3 flex flex-wrap gap-2">
      <input formControlName="nombre" aria-label="Nombre de la categoría" placeholder="Nombre de la categoría"
        maxlength="50" class="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white p-2" />
      <button type="submit" [disabled]="formulario.invalid" class="boton">
        {{ editando() ? 'Guardar cambios' : 'Agregar' }}
      </button>
      @if (editando()) {
        <button type="button" class="boton-suave" (click)="cancelar()">Cancelar</button>
      }
    </form>

    @if (error()) {
      <p role="alert" class="aviso-error mb-3">{{ error() }}</p>
    }

    <ul class="grid gap-3 lg:grid-cols-2">
      @for (c of categorias(); track c.id) {
        <li class="tarjeta flex flex-wrap items-center justify-between gap-3">
          <span class="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" class="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-800">
              {{ c.nombre.charAt(0).toUpperCase() }}
            </span>
            <span class="truncate">{{ c.nombre }}</span>
          </span>
          <span class="ml-auto flex gap-2">
            <button type="button" class="boton-suave" (click)="editar(c)">Editar</button>
            @if (porBorrar() === c.id) {
              <button type="button" class="boton !bg-red-700" (click)="eliminar(c)">Confirmar</button>
              <button type="button" class="boton-suave" (click)="porBorrar.set(null)">No</button>
            } @else {
              <button type="button" class="boton-suave !text-red-700" (click)="porBorrar.set(c.id)">Eliminar</button>
            }
          </span>
        </li>
      } @empty {
        <li class="tarjeta text-slate-500">Todavía no tienes categorías.</li>
      }
    </ul>
  `,
})
export class Categorias {
  private readonly gastos = inject(GastosService);

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly editando = signal<number | null>(null);
  protected readonly porBorrar = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly formulario = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(50)]],
  });

  constructor() {
    this.cargar();
  }

  protected editar(categoria: Categoria): void {
    this.editando.set(categoria.id);
    this.formulario.setValue({ nombre: categoria.nombre });
  }

  protected cancelar(): void {
    this.editando.set(null);
    this.formulario.reset();
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      return;
    }
    this.error.set('');
    this.gastos.guardarCategoria(this.formulario.getRawValue().nombre, this.editando() ?? undefined).subscribe({
      next: () => {
        this.cancelar();
        this.cargar();
      },
      error: (e) => this.error.set(mensajeError(e)),
    });
  }

  protected eliminar(categoria: Categoria): void {
    this.error.set('');
    this.porBorrar.set(null);
    this.gastos.eliminarCategoria(categoria.id).subscribe({
      next: () => this.cargar(),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }

  private cargar(): void {
    this.gastos.categorias().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: (e) => this.error.set(mensajeError(e)),
    });
  }
}
