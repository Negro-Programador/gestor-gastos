import { Movimiento, Tipo } from '../gastos/gastos.service';
import { gastosPorCategoria, porMes } from './agregados';

const movimiento = (categoria: string, monto: number, fecha: string, tipo: Tipo = 'GASTO') =>
  ({ id: 0, categoriaId: 0, categoria, monto, fecha, tipo, descripcion: '' }) as Movimiento;

describe('agregados de las gráficas', () => {
  it('suma los gastos por categoría y agrupa las menores en Otras', () => {
    const datos = [
      movimiento('Comida', 10, '2026-12-01'),
      movimiento('Comida', 20, '2026-12-02'),
      movimiento('Transporte', 25, '2026-12-03'),
      movimiento('Ocio', 5, '2026-12-04'),
      movimiento('Salud', 4, '2026-12-05'),
      movimiento('Sueldo', 900, '2026-12-05', 'INGRESO'),
    ];

    expect(gastosPorCategoria(datos, 3)).toEqual([
      { etiqueta: 'Comida', valor: 30 },
      { etiqueta: 'Transporte', valor: 25 },
      { etiqueta: 'Otras', valor: 9 },
    ]);
  });

  it('incluye los meses sin datos y cruza el cambio de año', () => {
    const datos = [
      movimiento('Comida', 10, '2026-12-31'),
      movimiento('Sueldo', 50, '2027-02-01', 'INGRESO'),
    ];

    const meses = porMes(datos, new Date(2027, 1, 15), 3);

    expect(meses.map((m) => [m.clave, m.ingresos, m.gastos])).toEqual([
      ['2026-12', 0, 10],
      ['2027-01', 0, 0],
      ['2027-02', 50, 0],
    ]);
  });
});
