// Dhawily — Pricing Engine v3. All prices in TND.

export const PRICING = {
  NEON_PER_METER: 6,
  PLEXI_PER_M2: 100,
  CUT_COST: 5,
  FIXED_ACCESSORIES: 20,
  MINIMUM_PRICE: 100,      // Floor price — no sign under 100 TND
  POWER_SUPPLY: [
    { maxM: 3, cost: 8 }, { maxM: 4, cost: 10 },
    { maxM: 7, cost: 15 }, { maxM: 9, cost: 20 },
    { maxM: Infinity, cost: 30 },
  ],
  NEON_ROUNDING_CM: 2.5,
};

export interface PriceInput {
  width_cm: number;
  height_cm: number;
  path_length_cm: number;
  cuts: number;      // total CNC cut paths (including inner counters)
}

export interface PriceResult {
  width_cm: number; height_cm: number; area_m2: number;
  neonLengthCmRaw: number; neonLengthCmRounded: number; neonLengthM: number;
  numberOfCuts: number;
  costPlexi: number; costNeon: number; costPower: number;
  costCuts: number; costFixed: number;
  calculatedTotal: number;  // raw total before minimum
  total: number;            // final price (max of calculated vs minimum)
  isMinimumApplied: boolean;
  estimatedDays: number; delivery: string;
}
export type PricingBreakdown = PriceResult;

function roundUp(x: number, step: number) { return Math.ceil(x / step) * step; }
function r2(n: number) { return Math.round(n * 100) / 100; }
function powerCost(m: number) {
  for (const t of PRICING.POWER_SUPPLY) if (m <= t.maxM) return t.cost;
  return 30;
}

export function computePrice(input: PriceInput): PriceResult {
  const { width_cm, height_cm, path_length_cm, cuts } = input;

  const area_m2 = (width_cm * height_cm) / 10000;
  const costPlexi = area_m2 * PRICING.PLEXI_PER_M2;

  const neonCmR = roundUp(Math.max(path_length_cm, 0), PRICING.NEON_ROUNDING_CM);
  const neonM = neonCmR / 100;
  const costNeon = neonM * PRICING.NEON_PER_METER;

  const costPower = powerCost(neonM);
  const costCuts = Math.max(cuts, 1) * PRICING.CUT_COST;
  const costFixed = PRICING.FIXED_ACCESSORIES;

  const calculatedTotal = costPlexi + costNeon + costPower + costCuts + costFixed;
  const isMinimumApplied = calculatedTotal < PRICING.MINIMUM_PRICE;
  const total = Math.max(calculatedTotal, PRICING.MINIMUM_PRICE);

  const days = neonM > 5 || area_m2 > 0.5 ? 8 : 6;

  console.log('[Dhawily Pricing]', {
    width_cm: +width_cm.toFixed(2), height_cm: +height_cm.toFixed(2),
    area_m2: +area_m2.toFixed(4), cuts, neonM: +neonM.toFixed(3),
    calculated: +calculatedTotal.toFixed(2), total: +total.toFixed(2),
    minApplied: isMinimumApplied,
  });

  return {
    width_cm, height_cm, area_m2: r2(area_m2),
    neonLengthCmRaw: path_length_cm, neonLengthCmRounded: neonCmR, neonLengthM: neonM,
    numberOfCuts: Math.max(cuts, 1),
    costPlexi: r2(costPlexi), costNeon: r2(costNeon), costPower, costCuts, costFixed,
    calculatedTotal: r2(calculatedTotal),
    total: r2(total),
    isMinimumApplied,
    estimatedDays: days,
    delivery: days <= 7 ? '5–7 business days' : '7–10 business days',
  };
}

export function calculatePrice(input: { neonLengthCm: number; widthCm: number; heightCm: number; numberOfPaths: number }) {
  return computePrice({ width_cm: input.widthCm, height_cm: input.heightCm, path_length_cm: input.neonLengthCm, cuts: input.numberOfPaths });
}
