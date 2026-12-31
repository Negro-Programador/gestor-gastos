import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Presupuesto {
  id: number;
  categoriaId: number;
  categoria: string;
  mes: string;
  limite: number;
  gastado: number;
  porcentaje: number;
  estado: 'NORMAL' | 'CERCA' | 'SUPERADO';
}

@Injectable({ providedIn: 'root' })
export class PresupuestosService {
  private readonly http = inject(HttpClient);

  listar(mes: string) {
    return this.http.get<Presupuesto[]>('/api/presupuestos', { params: { mes } });
  }

  crear(datos: { categoriaId: number; mes: string; limite: number }) {
    return this.http.post<Presupuesto>('/api/presupuestos', datos);
  }

  cambiarLimite(id: number, limite: number) {
    return this.http.put<Presupuesto>(`/api/presupuestos/${id}`, { limite });
  }

  eliminar(id: number) {
    return this.http.delete<void>(`/api/presupuestos/${id}`);
  }
}