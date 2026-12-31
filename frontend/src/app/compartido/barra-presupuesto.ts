import { Component, computed, input } from '@angular/core';

import { Presupuesto } from '../gastos/presupuestos.service';

/** Barra de uso de un presupuesto: verde, ámbar cerca del límite y roja al superarlo. */
@Component({
  selector: 'app-barra-presupuesto',
  host: { class: 'block' },
  template: `
    <div class="h-2 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin="0" aria-valuemax="100"
      [attr.aria-valuenow]="ancho()" [attr.aria-label]="'Uso de ' + presupuesto().categoria">
      <div class="h-full rounded-full" [class]="color()" [style.width.%]="ancho()"></div>
    </div>
  `,
})
export class BarraPresupuesto {
  readonly presupuesto = input.required<Presupuesto>();
  protected readonly ancho = computed(() => Math.min(this.presupuesto().porcentaje, 100));
  protected readonly color = computed(() => {
    const estado = this.presupuesto().estado;
    return estado === 'SUPERADO' ? 'bg-red-600' : estado === 'CERCA' ? 'bg-amber-500' : 'bg-emerald-600';
  });
}
