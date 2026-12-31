import { Movimiento, Tipo } from '../gastos/gastos.service';

export interface Total {
  etiqueta: string;
  valor: number;
}

export interface Mes {
  clave: string; // AAAA-MM
  etiqueta: string;
  ingresos: number;
  gastos: number;
}

/** Gastos por categoría, de mayor a menor. Lo que no cabe se agrupa en "Otras". */
export function gastosPorCategoria(movimientos: Movimiento[], maximo = 7): Total[] {
  const totales = new Map<string, number>();
  for (const m of movimientos.filter((m) => m.tipo === 'GASTO')) {
    totales.set(m.categoria, (totales.get(m.categoria) ?? 0) + m.monto);
  }
  const orden = [...totales]
    .map(([etiqueta, valor]) => ({ etiqueta, valor }))
    .sort((a, b) => b.valor - a.valor);
  if (orden.length <= maximo) {
    return orden;
  }
  const resto = orden.slice(maximo - 1).reduce((suma, t) => suma + t.valor, 0);
  return [...orden.slice(0, maximo - 1), { etiqueta: 'Otras', valor: resto }];
}

/** Ingresos y gastos de los últimos `cantidad` meses, incluidos los que no tienen datos. */
export function porMes(movimientos: Movimiento[], hoy: Date, cantidad = 6): Mes[] {
  const sumar = (clave: string, tipo: Tipo) =>
    movimientos
      .filter((m) => m.tipo === tipo && m.fecha.startsWith(clave))
      .reduce((suma, m) => suma + m.monto, 0);

  return Array.from({ length: cantidad }, (_, i) => {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - (cantidad - 1 - i), 1);
    const clave = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
    return {
      clave,
      etiqueta: fecha.toLocaleDateString('es-CO', { month: 'short', year: '2-digit' }),
      ingresos: sumar(clave, 'INGRESO'),
      gastos: sumar(clave, 'GASTO'),
    };
  });
}
