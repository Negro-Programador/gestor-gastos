import { Component, input } from '@angular/core';

const TRAZOS = {
  inicio: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  movimientos: 'M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7',
  presupuestos: 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l8-8',
  categorias: 'M3 3h8l10 10-8 8L3 11V3zM7.5 7.5h.01',
  salir: 'M14 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3M9 12h12M18 9l3 3-3 3',
  mas: 'M12 5v14M5 12h14',
  anterior: 'M15 6l-6 6 6 6',
  siguiente: 'M9 6l6 6-6 6',
};

export type NombreIcono = keyof typeof TRAZOS;

/** Icono de línea decorativo: el texto o la etiqueta del control lo describe. */
@Component({
  selector: 'app-icono',
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round">
      <path [attr.d]="trazos[nombre()]" />
    </svg>
  `,
})
export class Icono {
  readonly nombre = input.required<NombreIcono>();
  protected readonly trazos = TRAZOS;
}
