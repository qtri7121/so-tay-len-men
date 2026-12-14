import { describe, it, expect } from 'vitest';
import { calculateKefir } from './kefirCalc';

describe('kefirCalc', () => {
  it('computes F1 hybrid 10g + 220mL fresh milk + NZMP + 2% WPI accurately', () => {
    const res = calculateKefir({
      currentMode: 'f1_grains',
      grainsGInput: '10',
      milkRatio: 50,
      currentF1Formula: 'm1_hybrid',
      m1FreshMilkInput: '220',
      chkWheyBoost: true,
      chkCandida: true
    });

    expect(res.totalOutMl).toBe(500);
    expect(res.rows.some((r) => r.name.includes('NZMP') && r.amt === '45 g')).toBe(true);
    expect(res.rows.some((r) => r.name.includes('Whey Protein') && r.amt === '10 g')).toBe(true);
    expect(res.rows.some((r) => r.amt.includes('Stevia'))).toBe(true);
  });

  it('anchors F2 capacity to f1StarterInput and warns on excess fresh milk', () => {
    const res = calculateKefir({
      currentMode: 'f2_clone',
      f1StarterInput: '100',
      f2FreshMilkInput: '500',
      f2ProductType: 'spoon_no_fresh',
      f2FatSource: 'nzmp',
      f2SweetSource: 'condensed'
    });

    expect(res.f2MaxMilkBaseMl).toBe(300);
    expect(res.alerts.some((a) => a.type === 'warn' && a.html.includes('Giới hạn theo Men cái F1'))).toBe(true);
  });

  it('uses 80-85C for creamer_powder and warns when Casein protein is too low', () => {
    const res = calculateKefir({
      currentMode: 'f2_clone',
      f1StarterInput: '200',
      f2FreshMilkInput: '0',
      f2ProductType: 'spoon_no_fresh',
      f2FatSource: 'creamer_powder',
      f2SweetSource: 'condensed'
    });

    expect(res.proteinPct).toBeLessThan(2.5);
    expect(res.alerts.some((a) => a.type === 'danger' && a.html.includes('thiếu Đạm Casein'))).toBe(true);
    expect(res.steps.some((s) => s.includes('80–85°C'))).toBe(true);
  });

  it('uses 50-55C for NZMP in F2', () => {
    const res = calculateKefir({
      currentMode: 'f2_clone',
      f1StarterInput: '200',
      f2FreshMilkInput: '0',
      f2ProductType: 'spoon_no_fresh',
      f2FatSource: 'nzmp',
      f2SweetSource: 'condensed'
    });

    expect(res.steps.some((s) => s.includes('50–55°C'))).toBe(true);
    expect(res.proteinPct).toBeGreaterThanOrEqual(2.8);
  });

  it('computes Mode 3 business projection for Day 1/10/20/30', () => {
    const res = calculateKefir({
      currentMode: 'biz_plan',
      bizStartInput: '10',
      bizDoubleDays: '8',
      bizKeepMotherInput: '30',
      bizPricePer5gInput: '45000'
    });

    expect(res.rows).toHaveLength(5);
    expect(res.outMetric1).toContain('135 g');
  });
});
