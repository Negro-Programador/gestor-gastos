import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export type Tipo = 'INGRESO' | 'GASTO';

export interface Categoria {
  id: number;
  nombre: string;
}

export interface DatosMovimiento {
  categoriaId: number;
  tipo: Tipo;
  monto: number;
  fecha: string;
  descripcion: string;
}

export interface Movimiento extends DatosMovimiento {
  id: number;
  categoria: string;
}

export interface Resumen {
  ingresos: number;
  gastos: number;
  saldo: number;
}

export interface Filtro {
  desde?: string;
  hasta?: string;
  categoriaId?: number | null;
}

@Injectable({ providedIn: 'root' })
export class GastosService {
  private readonly http = inject(HttpClient);

  categorias() {
    return this.http.get<Categoria[]>('/api/categorias');
  }

  guardarCategoria(nombre: string, id?: number) {
    return id
      ? this.http.put<Categoria>(`/api/categorias/${id}`, { nombre })
      : this.http.post<Categoria>('/api/categorias', { nombre });
  }

  eliminarCategoria(id: number) {
    return this.http.delete<void>(`/api/categorias/${id}`);
  }

  movimientos(filtro: Filtro = {}) {
    return this.http.get<Movimiento[]>('/api/movimientos', { params: parametros(filtro) });
  }

  resumen(filtro: Filtro) {
    return this.http.get<Resumen>('/api/movimientos/resumen', { params: parametros(filtro) });
  }

  movimiento(id: number) {
    return this.http.get<Movimiento>(`/api/movimientos/${id}`);
  }

  guardarMovimiento(datos: DatosMovimiento, id?: number) {
    return id
      ? this.http.put<Movimiento>(`/api/movimientos/${id}`, datos)
      : this.http.post<Movimiento>('/api/movimientos', datos);
  }

  eliminarMovimiento(id: number) {
    return this.http.delete<void>(`/api/movimientos/${id}`);
  }
}

function parametros(filtro: Filtro): HttpParams {
  let params = new HttpParams();
  for (const [clave, valor] of Object.entries(filtro)) {
    if (valor) {
      params = params.set(clave, valor);
    }
  }
  return params;
}

/** Mensaje legible a partir de la respuesta ProblemDetail del servidor. */
export function mensajeError(error: HttpErrorResponse): string {
  if (error.status === 400) {
    return 'Revisa los datos ingresados.';
  }
  if (error.status === 404 || error.status === 409 || error.status === 503) {
    return error.error?.detail ?? 'No fue posible completar la operación.';
  }
  return 'No fue posible conectar con el servidor. Intenta de nuevo.';
}

/** Fecha local en formato AAAA-MM-DD (toISOString usaría la hora UTC). */
export function fechaIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}
