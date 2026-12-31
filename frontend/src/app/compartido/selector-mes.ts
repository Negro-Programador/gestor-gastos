import { Component, computed, model } from '@angular/core';

import { moverMes, nombreMes } from './meses';
import { Icono } from './icono';

/** Cambia de mes con flechas; el valor tiene formato AAAA-MM. */
@Component({
  selector: 'app-selector-mes',
  imports: [Icono],
  host: { class: 'inline-flex items-center rounded-lg border border-slate-300 bg-white' },
  template: `
    <button type="button" class="p-2" aria-label="Mes anterior" (click)="mover(-1)"><app-icono nombre="anterior" /></button>
    <span class="min-w-32 text-center text-sm first-letter:uppercase" aria-live="polite">{{ nombre() }}</span>
    <button type="button" class="p-2" aria-label="Mes siguiente" (click)="mover(1)"><app-icono nombre="siguiente" /></button>
  `,
})
export class SelectorMes {
  readonly mes = model.required<string>();
  protected readonly nombre = computed(() => nombreMes(this.mes()));

  protected mover(cantidad: number): void {
    this.mes.set(moverMes(this.mes(), cantidad));
  }
}
