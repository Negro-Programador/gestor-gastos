/** Utilidades para meses en formato AAAA-MM. */

export function primerDia(mes: string): Date {
  const [anio, numero] = mes.split('-').map(Number);
  return new Date(anio, numero - 1, 1);
}

export function moverMes(mes: string, cantidad: number): string {
  const fecha = primerDia(mes);
  fecha.setMonth(fecha.getMonth() + cantidad);
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
}

export function nombreMes(mes: string): string {
  return primerDia(mes).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
}
