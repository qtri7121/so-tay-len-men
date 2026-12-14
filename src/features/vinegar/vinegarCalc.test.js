import { describe, it, expect } from 'vitest';
import { calculateVinegar, NUTRIENT_OPTIONS } from './vinegarCalc';

describe('vinegarCalc', () => {
  it('exposes all 8 nutrient sources', () => {
    expect(NUTRIENT_OPTIONS).toHaveLength(8);
  });

  it('computes 1L standard yeast_sugar batch accurately', () => {
    const res = calculateVinegar({
      mode: 'total',
      totalLiters: 1.0,
      starterPct: 20,
      targetAbv: 6.2,
      stockAbv: 96,
      nutrient: 'yeast_sugar',
      yeastDose: 3.5,
      twoStageEthanol: true
    });

    expect(res.totalMl).toBe(1000);
    expect(res.starterMl).toBe(200);
    expect(res.ethAddMl).toBeCloseTo(64.58, 1);
    expect(res.minJarL).toBe('1.3');
    expect(res.estTime).toBe('7 – 12 ngày');
    expect(res.rows.some((r) => r.name.includes('Châm 2 nhịp'))).toBe(true);
    expect(res.alerts[0].type).toBe('ok');
  });

  it('subtracts beer alcohol when beer nutrient is selected', () => {
    const base = calculateVinegar({
      mode: 'total',
      totalLiters: 1.0,
      starterPct: 20,
      targetAbv: 6.2,
      stockAbv: 96,
      nutrient: 'yeast_sugar'
    });
    const beer = calculateVinegar({
      mode: 'total',
      totalLiters: 1.0,
      starterPct: 20,
      targetAbv: 6.2,
      stockAbv: 96,
      nutrient: 'beer'
    });

    expect(beer.beerMl).toBe(240);
    expect(beer.ethAddMl).toBeLessThan(base.ethAddMl);
  });

  it('computes propagate preset 1.4L -> keep 0.2L, 4L batch', () => {
    const res = calculateVinegar({
      mode: 'propagate',
      haveStarterL: 1.4,
      reserveL: 0.2,
      starterPct: 30,
      targetAbv: 5.8,
      stockAbv: 96
    });

    expect(res.starterMl).toBeCloseTo(1200, 1);
    expect(res.totalMl).toBeCloseTo(4000, 1);
    expect(res.reserveMl).toBeCloseTo(200, 1);
  });

  it('triggers alcohol shock warning when targetAbv > 7.5', () => {
    const res = calculateVinegar({ targetAbv: 8.0 });
    expect(res.alerts.some((a) => a.type === 'warn' && a.html.includes('sốc cồn'))).toBe(true);
  });
});
