import { moverMes } from './meses';

describe('meses', () => {
  it('avanza y retrocede cruzando el cambio de año', () => {
    expect(moverMes('2026-12', 1)).toBe('2027-01');
    expect(moverMes('2027-01', -1)).toBe('2026-12');
  });
});
