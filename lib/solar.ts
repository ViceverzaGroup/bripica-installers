/**
 * Modelo de rentabilidad solar residencial para Florida Central.
 * Todas las constantes estan agrupadas aqui para que sean faciles de ajustar
 * cuando Bripica tenga sus propios precios cerrados.
 */
export const SOLAR = {
  /** kWh producidos al ano por cada kW de potencia instalada (Orlando, tejado tipico). */
  SPECIFIC_YIELD: 1450,
  /** Potencia de un panel moderno, en vatios. */
  PANEL_WATTS: 440,
  /** Superficie de un panel, en m2 (aprox. 1,76 x 1,13 m). */
  PANEL_AREA_M2: 2.0,
  /** Fraccion del tejado realmente aprovechable (retranqueos, chimeneas, sombras). */
  USABLE_ROOF_FRACTION: 0.75,
  /** Coste instalado por vatio, en USD (media Florida 2026). */
  COST_PER_WATT: 2.85,
  /** Credito fiscal federal (Residential Clean Energy Credit). */
  FEDERAL_TAX_CREDIT: 0.3,
  /** Precio de la electricidad por defecto en Florida, USD/kWh. */
  DEFAULT_RATE: 0.165,
  /** Consumo mensual medio de una vivienda unifamiliar en Florida, kWh. */
  DEFAULT_MONTHLY_KWH: 1150,
  /** Subida anual estimada del precio de la luz. */
  RATE_ESCALATION: 0.035,
  /** Perdida de rendimiento anual de los paneles. */
  DEGRADATION: 0.005,
  /** Valor del excedente vertido a red frente al precio minorista (net metering FL). */
  EXPORT_CREDIT_RATIO: 1.0,
  /** kg de CO2 por kWh de la red electrica de Florida. */
  CO2_PER_KWH: 0.386,
  /** Anos de vida util considerados. */
  LIFETIME_YEARS: 25,
} as const;

export type SolarInput = {
  /** Consumo mensual medio en kWh. */
  monthlyKwh: number;
  /** Gasto mensual medio en USD. */
  monthlyCost: number;
  /** Area de tejado dibujada en m2 (opcional). */
  roofAreaM2?: number;
  /** Numero de paneles forzado (opcional, gana sobre el area). */
  panelsOverride?: number;
};

export type SolarResult = {
  rate: number;
  annualKwh: number;
  annualCost: number;
  panelsThatFit: number;
  panelsNeeded: number;
  panels: number;
  systemKw: number;
  annualProduction: number;
  offsetPct: number;
  annualSavings: number;
  monthlySavings: number;
  grossCost: number;
  taxCredit: number;
  netCost: number;
  paybackYears: number;
  lifetimeSavings: number;
  co2TonsPerYear: number;
  treesEquivalent: number;
  roofAreaM2: number | null;
};

const round = (n: number, d = 0) => {
  const f = 10 ** d;
  return Math.round(n * f) / f;
};

export function calculateSolar(input: SolarInput): SolarResult {
  const monthlyKwh = Math.max(50, input.monthlyKwh || SOLAR.DEFAULT_MONTHLY_KWH);
  const annualKwh = monthlyKwh * 12;

  const monthlyCost = input.monthlyCost > 0 ? input.monthlyCost : monthlyKwh * SOLAR.DEFAULT_RATE;
  const annualCost = monthlyCost * 12;
  const rate = annualCost / annualKwh;

  // Cuantos paneles caben fisicamente en el tejado dibujado
  const roofAreaM2 = input.roofAreaM2 && input.roofAreaM2 > 0 ? input.roofAreaM2 : null;
  const panelsThatFit = roofAreaM2
    ? Math.floor((roofAreaM2 * SOLAR.USABLE_ROOF_FRACTION) / SOLAR.PANEL_AREA_M2)
    : 0;

  // Cuantos paneles harian falta para cubrir el 100% del consumo
  const kwPerPanel = SOLAR.PANEL_WATTS / 1000;
  const panelsNeeded = Math.ceil(annualKwh / (SOLAR.SPECIFIC_YIELD * kwPerPanel));

  // Dimensionado final: nunca mas de lo que hace falta, nunca mas de lo que cabe
  let panels = input.panelsOverride ?? (panelsThatFit > 0 ? Math.min(panelsThatFit, panelsNeeded) : panelsNeeded);
  panels = Math.max(4, panels);

  const systemKw = panels * kwPerPanel;
  const annualProduction = systemKw * SOLAR.SPECIFIC_YIELD;

  const selfUsed = Math.min(annualProduction, annualKwh);
  const exported = Math.max(0, annualProduction - annualKwh);
  const annualSavings = selfUsed * rate + exported * rate * SOLAR.EXPORT_CREDIT_RATIO;

  const grossCost = systemKw * 1000 * SOLAR.COST_PER_WATT;
  const taxCredit = grossCost * SOLAR.FEDERAL_TAX_CREDIT;
  const netCost = grossCost - taxCredit;

  // Amortizacion acumulando ahorro real ano a ano (sube la luz, bajan los paneles)
  let cumulative = 0;
  let paybackYears = 0;
  let lifetimeSavings = 0;
  for (let year = 0; year < SOLAR.LIFETIME_YEARS; year++) {
    const yearRate = rate * (1 + SOLAR.RATE_ESCALATION) ** year;
    const yearProduction = annualProduction * (1 - SOLAR.DEGRADATION) ** year;
    const yearSelfUsed = Math.min(yearProduction, annualKwh);
    const yearExported = Math.max(0, yearProduction - annualKwh);
    const yearSavings = yearSelfUsed * yearRate + yearExported * yearRate * SOLAR.EXPORT_CREDIT_RATIO;
    lifetimeSavings += yearSavings;
    if (paybackYears === 0) {
      const prev = cumulative;
      cumulative += yearSavings;
      if (cumulative >= netCost) paybackYears = year + (netCost - prev) / yearSavings;
    }
  }
  if (paybackYears === 0) paybackYears = SOLAR.LIFETIME_YEARS;

  const co2TonsPerYear = (annualProduction * SOLAR.CO2_PER_KWH) / 1000;

  return {
    rate: round(rate, 4),
    annualKwh: round(annualKwh),
    annualCost: round(annualCost),
    panelsThatFit,
    panelsNeeded,
    panels,
    systemKw: round(systemKw, 2),
    annualProduction: round(annualProduction),
    offsetPct: round(Math.min(100, (annualProduction / annualKwh) * 100)),
    annualSavings: round(annualSavings),
    monthlySavings: round(annualSavings / 12),
    grossCost: round(grossCost),
    taxCredit: round(taxCredit),
    netCost: round(netCost),
    paybackYears: round(paybackYears, 1),
    lifetimeSavings: round(lifetimeSavings - netCost),
    co2TonsPerYear: round(co2TonsPerYear, 1),
    treesEquivalent: Math.round((co2TonsPerYear * 1000) / 21),
    roofAreaM2: roofAreaM2 ? round(roofAreaM2) : null,
  };
}

/** Area geodesica de un poligono lat/lng, en m2 (formula de exceso esferico). */
export function polygonAreaM2(points: { lat: number; lng: number }[]): number {
  if (points.length < 3) return 0;
  const R = 6378137;
  const rad = (d: number) => (d * Math.PI) / 180;
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    total += (rad(p2.lng) - rad(p1.lng)) * (2 + Math.sin(rad(p1.lat)) + Math.sin(rad(p2.lat)));
  }
  return Math.abs((total * R * R) / 2);
}
