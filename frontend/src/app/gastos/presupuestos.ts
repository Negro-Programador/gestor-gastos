import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { BarraPresupuesto } from '../compartido/barra-presupuesto';
import { SelectorMes } from '../compartido/selector-mes';
import { Categoria, GastosService, fechaIso, mensajeError } from './gastos.service';
import { Presupuesto, PresupuestosService } from './presupuestos.service';

@Component({
  selector: 'app-presupuestos',
  imports: [ReactiveFormsModule, CurrencyPipe, BarraPresupuesto, SelectorMes],
  template: `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Presupuestos</h1>
      <app-selector-mes [mes]="mes()" (mesChange)="cambiarMes($event)" />
    </div>

    <form [formGroup]="formulario" (ngSubmit)="guardar()" class="tarjeta mb-3 flex flex-wrap items-end gap-2">
      <label class="min-w-40 flex-1 text-sm">Categoría
        <select formControlName="categoriaId" class="campo">
          <option [ngValue]="0" disabled>Selecciona una</option>
          @for (c of categorias(); track c.id) {
            <option [ngValue]="c.id">{{ c.nombre }}</option>
          }
        </select>
      </label>
      <label class="min-w-32 flex-1 text-sm">Límite
        <input type="number" inputmode="decimal" formControlName="limite" min="0.01" step="0.01" class="campo" />
      </label>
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
      @for (p of presupuestos(); track p.id) {
        <li class="tarjeta">
          <div class="mb-2 flex justify-between gap-3">
            <span class="truncate font-medium">{{ p.categoria }}</span>
            <span [class.text-red-700]="p.estado === 'SUPERADO'">{{ p.porcentaje }} %</span>
          </div>
          <app-barra-presupuesto [presupuesto]="p" />
          <p class="mt-2 text-sm text-slate-500">
            {{ p.gastado | currency: 'COP' : '$' : '1.0-2' }} de {{ p.limite | currency: 'COP' : '$' : '1.0-2' }}
          </p>
          @if (p.estado === 'SUPERADO') {
            <p class="text-sm font-bold text-red-700">Superaste el presupuesto por {{ p.gastado - p.limite | currency: 'COP' : '$' : '1.0-2' }}.</p>
          } @else if (p.estado === 'CERCA') {
            <p class="text-sm font-bold text-amber-700">Estás cerca del límite. Quedan {{ p.limite - p.gastado | currency: 'COP' : '$' : '1.0-2' }}.</p>
          } @else {
            <p class="text-sm">Quedan {{ p.limite - p.gastado | currency: 'COP' : '$' : '1.0-2' }}.</p>
          }
          <div class="mt-3 flex justify-end gap-2">
            <button type="button" class="boton-suave" (click)="editar(p)">Editar</button>
            @if (porBorrar() === p.id) {
              <button type="button" class="boton !bg-red-700" (click)="eliminar(p)">Confirmar</button>
              <button type="button" class="boton-suave" (click)="porBorrar.set(null)">No</button>
            } @else {
              <button type="button" class="boton-suave !text-red-700" (click)="porBorrar.set(p.id)">Eliminar</button>
            }
          </div>
        </li>
      } @empty {
        <li class="tarjeta text-slate-500">No hay presupuestos para este mes.</li>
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

  protected cambiarMes(mes: string): void {
    this.mes.set(mes);
    this.cancelar();
    this.cargar();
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