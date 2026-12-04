export type CalcMode = 'forward' | 'reverse';
export type CurrencyCode = 'EUR' | 'USD' | 'GBP';
export type PaymentMethodId =
  | 'eu_standard'
  | 'uk_card'
  | 'intl_card'
  | 'us_standard'
  | 'link_wallet'
  | 'sepa_debit'
  | 'custom';

export interface PaymentMethodRate {
  id: PaymentMethodId;
  percent: number;
  fixed: number;
  defaultSepaCap?: number;
}

export const PAYMENT_METHOD_RATES: Record<PaymentMethodId, PaymentMethodRate> = {
  eu_standard: { id: 'eu_standard', percent: 1.5, fixed: 0.25 },
  uk_card: { id: 'uk_card', percent: 2.5, fixed: 0.25 },
  intl_card: { id: 'intl_card', percent: 3.25, fixed: 0.25 },
  us_standard: { id: 'us_standard', percent: 2.9, fixed: 0.30 },
  link_wallet: { id: 'link_wallet', percent: 1.5, fixed: 0.25 },
  sepa_debit: { id: 'sepa_debit', percent: 0.8, fixed: 0.25, defaultSepaCap: 5.0 },
  custom: { id: 'custom', percent: 2.2, fixed: 0.25 },
};

export const CURRENCY_META: Record<CurrencyCode, { symbol: string; code: CurrencyCode }> = {
  EUR: { symbol: '€', code: 'EUR' },
  USD: { symbol: '$', code: 'USD' },
  GBP: { symbol: '£', code: 'GBP' },
};

export interface CalculatorState {
  mode: CalcMode;
  amount: number;
  currency: CurrencyCode;
  paymentMethod: PaymentMethodId;
  customPercent: number;
  customFixed: number;
  sepaCapEnabled: boolean;
  sepaCapAmount: number;
  fxConversionEnabled: boolean;
  fxRatePercent: number;
  billingEnabled: boolean;
  billingRatePercent: number;
  radarEnabled: boolean;
  radarFixedFee: number;
  taxAddOnEnabled: boolean;
  taxAddOnRatePercent: number;
  invoiceVatEnabled: boolean;
  invoiceVatPercent: number;
  concept: string;
  notes: string;
}

export const DEFAULT_CALCULATOR_STATE: CalculatorState = {
  mode: 'reverse',
  amount: 500,
  currency: 'EUR',
  paymentMethod: 'eu_standard',
  customPercent: 2.2,
  customFixed: 0.25,
  sepaCapEnabled: true,
  sepaCapAmount: 5.0,
  fxConversionEnabled: false,
  fxRatePercent: 2.0,
  billingEnabled: false,
  billingRatePercent: 0.7,
  radarEnabled: false,
  radarFixedFee: 0.05,
  taxAddOnEnabled: false,
  taxAddOnRatePercent: 0.5,
  invoiceVatEnabled: false,
  invoiceVatPercent: 21,
  concept: 'SaaS / Consulting Invoice',
  notes: '',
};

export interface FeeBreakdown {
  mode: CalcMode;
  grossAmount: number;
  netPayout: number;
  totalFee: number;
  percentageFeeTotal: number;
  fixedFeeTotal: number;
  baseProcessingFee: number;
  basePercentFee: number;
  baseFixedFee: number;
  sepaCapApplied: boolean;
  fxFee: number;
  billingFee: number;
  radarFee: number;
  taxAddOnFee: number;
  effectiveFeeRatePercent: number;
  fixedShareOfFeePercent: number;
  combinedPercentRate: number;
  combinedFixedFee: number;
  isHighEffectiveRate: boolean;
  isSevereEffectiveRate: boolean;
  invoiceNetBase: number;
  invoiceVatAmount: number;
}

export interface ComparisonRow {
  key: string;
  methodId: PaymentMethodId;
  forceFx: boolean;
  percentLabel: number;
  fixedLabel: number;
  grossAmount: number;
  totalFee: number;
  netPayout: number;
  effectiveFeeRatePercent: number;
  sepaCapApplied: boolean;
}

export interface PresetConfig {
  id: string;
  patch: Partial<CalculatorState>;
}

export const PRESET_CONFIGS: PresetConfig[] = [
  {
    id: 'eu_card',
    patch: {
      mode: 'forward',
      amount: 100,
      currency: 'EUR',
      paymentMethod: 'eu_standard',
      fxConversionEnabled: false,
      billingEnabled: false,
      radarEnabled: false,
      taxAddOnEnabled: false,
      concept: 'EU Client Card Payment',
    },
  },
  {
    id: 'intl_fx',
    patch: {
      mode: 'reverse',
      amount: 250,
      currency: 'EUR',
      paymentMethod: 'intl_card',
      fxConversionEnabled: true,
      fxRatePercent: 2.0,
      billingEnabled: false,
      radarEnabled: false,
      taxAddOnEnabled: false,
      concept: 'International Card + 2% FX Payout',
    },
  },
  {
    id: 'saas_sub',
    patch: {
      mode: 'forward',
      amount: 49,
      currency: 'EUR',
      paymentMethod: 'eu_standard',
      fxConversionEnabled: false,
      billingEnabled: true,
      billingRatePercent: 0.7,
      radarEnabled: true,
      radarFixedFee: 0.05,
      taxAddOnEnabled: false,
      concept: 'Monthly SaaS Subscription',
    },
  },
  {
    id: 'micropayment',
    patch: {
      mode: 'forward',
      amount: 5,
      currency: 'EUR',
      paymentMethod: 'eu_standard',
      fxConversionEnabled: false,
      billingEnabled: false,
      radarEnabled: false,
      taxAddOnEnabled: false,
      concept: '5.00€ Micropayment Stress Test',
    },
  },
  {
    id: 'sepa_b2b',
    patch: {
      mode: 'reverse',
      amount: 1200,
      currency: 'EUR',
      paymentMethod: 'sepa_debit',
      sepaCapEnabled: true,
      sepaCapAmount: 5.0,
      fxConversionEnabled: false,
      billingEnabled: false,
      radarEnabled: false,
      taxAddOnEnabled: false,
      concept: 'B2B SEPA Direct Debit Invoice',
    },
  },
];

export function roundCents(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function clampNonNegative(value: number, max = 10_000_000): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(value, max);
}

export function getActiveMethodRate(state: CalculatorState): { percent: number; fixed: number } {
  if (state.paymentMethod === 'custom') {
    return {
      percent: clampNonNegative(state.customPercent, 50),
      fixed: clampNonNegative(state.customFixed, 100),
    };
  }
  const preset = PAYMENT_METHOD_RATES[state.paymentMethod];
  return { percent: preset.percent, fixed: preset.fixed };
}

function evaluateForwardFromGross(gross: number, state: CalculatorState): FeeBreakdown {
  const safeGross = roundCents(clampNonNegative(gross));
  const { percent: basePercent, fixed: baseFixed } = getActiveMethodRate(state);

  const fxPercent = state.fxConversionEnabled ? clampNonNegative(state.fxRatePercent, 25) : 0;
  const billingPercent = state.billingEnabled ? clampNonNegative(state.billingRatePercent, 25) : 0;
  const taxAddOnPercent = state.taxAddOnEnabled ? clampNonNegative(state.taxAddOnRatePercent, 25) : 0;
  const radarFixed = state.radarEnabled ? clampNonNegative(state.radarFixedFee, 50) : 0;

  if (safeGross <= 0) {
    return {
      mode: state.mode,
      grossAmount: 0,
      netPayout: 0,
      totalFee: 0,
      percentageFeeTotal: 0,
      fixedFeeTotal: 0,
      baseProcessingFee: 0,
      basePercentFee: 0,
      baseFixedFee: 0,
      sepaCapApplied: false,
      fxFee: 0,
      billingFee: 0,
      radarFee: 0,
      taxAddOnFee: 0,
      effectiveFeeRatePercent: 0,
      fixedShareOfFeePercent: 0,
      combinedPercentRate: basePercent + fxPercent + billingPercent + taxAddOnPercent,
      combinedFixedFee: baseFixed + radarFixed,
      isHighEffectiveRate: false,
      isSevereEffectiveRate: false,
      invoiceNetBase: 0,
      invoiceVatAmount: 0,
    };
  }

  let basePercentFee = roundCents(safeGross * (basePercent / 100));
  let baseFixedFee = roundCents(baseFixed);
  let baseProcessingFee = roundCents(basePercentFee + baseFixedFee);
  let sepaCapApplied = false;

  if (
    state.paymentMethod === 'sepa_debit' &&
    state.sepaCapEnabled &&
    state.sepaCapAmount > 0 &&
    baseProcessingFee > state.sepaCapAmount
  ) {
    sepaCapApplied = true;
    baseProcessingFee = roundCents(state.sepaCapAmount);
    baseFixedFee = Math.min(baseFixedFee, baseProcessingFee);
    basePercentFee = roundCents(Math.max(0, baseProcessingFee - baseFixedFee));
  }

  const fxFee = roundCents(safeGross * (fxPercent / 100));
  const billingFee = roundCents(safeGross * (billingPercent / 100));
  const taxAddOnFee = roundCents(safeGross * (taxAddOnPercent / 100));
  const radarFee = roundCents(radarFixed);

  const totalFee = roundCents(baseProcessingFee + fxFee + billingFee + taxAddOnFee + radarFee);
  const netPayout = roundCents(Math.max(0, safeGross - totalFee));

  const percentageFeeTotal = roundCents(basePercentFee + fxFee + billingFee + taxAddOnFee);
  const fixedFeeTotal = roundCents(baseFixedFee + radarFee);

  const effectiveFeeRatePercent = safeGross > 0 ? roundCents((totalFee / safeGross) * 100) : 0;
  const fixedShareOfFeePercent = totalFee > 0 ? roundCents((fixedFeeTotal / totalFee) * 100) : 0;

  let invoiceNetBase = safeGross;
  let invoiceVatAmount = 0;
  if (state.invoiceVatEnabled && state.invoiceVatPercent > 0) {
    const vatFactor = 1 + clampNonNegative(state.invoiceVatPercent, 100) / 100;
    invoiceNetBase = roundCents(safeGross / vatFactor);
    invoiceVatAmount = roundCents(safeGross - invoiceNetBase);
  }

  return {
    mode: state.mode,
    grossAmount: safeGross,
    netPayout,
    totalFee,
    percentageFeeTotal,
    fixedFeeTotal,
    baseProcessingFee,
    basePercentFee,
    baseFixedFee,
    sepaCapApplied,
    fxFee,
    billingFee,
    radarFee,
    taxAddOnFee,
    effectiveFeeRatePercent,
    fixedShareOfFeePercent,
    combinedPercentRate: roundCents(basePercent + fxPercent + billingPercent + taxAddOnPercent),
    combinedFixedFee: roundCents(baseFixed + radarFixed),
    isHighEffectiveRate: effectiveFeeRatePercent >= 4.0,
    isSevereEffectiveRate: effectiveFeeRatePercent >= 6.5,
    invoiceNetBase,
    invoiceVatAmount,
  };
}

export function calculateStripeBreakdown(state: CalculatorState): FeeBreakdown {
  const inputAmount = clampNonNegative(state.amount);

  if (state.mode === 'forward') {
    return evaluateForwardFromGross(inputAmount, state);
  }

  // Reverse Mode: solve for required Gross Amount so Net Payout >= desiredNetPayout
  const desiredNet = roundCents(inputAmount);
  if (desiredNet <= 0) {
    return evaluateForwardFromGross(0, state);
  }

  const { percent: basePercent, fixed: baseFixed } = getActiveMethodRate(state);
  const fxPercent = state.fxConversionEnabled ? clampNonNegative(state.fxRatePercent, 25) : 0;
  const billingPercent = state.billingEnabled ? clampNonNegative(state.billingRatePercent, 25) : 0;
  const taxAddOnPercent = state.taxAddOnEnabled ? clampNonNegative(state.taxAddOnRatePercent, 25) : 0;
  const radarFixed = state.radarEnabled ? clampNonNegative(state.radarFixedFee, 50) : 0;

  const addOnPercentRate = (fxPercent + billingPercent + taxAddOnPercent) / 100;
  const totalPercentRate = basePercent / 100 + addOnPercentRate;
  const totalFixed = baseFixed + radarFixed;

  const safeDenominator = Math.max(0.05, 1 - totalPercentRate);
  let estimatedGross = (desiredNet + totalFixed) / safeDenominator;

  // Handle SEPA cap in reverse mode
  if (state.paymentMethod === 'sepa_debit' && state.sepaCapEnabled && state.sepaCapAmount > 0) {
    const uncappedBaseFee = estimatedGross * (basePercent / 100) + baseFixed;
    if (uncappedBaseFee > state.sepaCapAmount) {
      const cappedDenominator = Math.max(0.05, 1 - addOnPercentRate);
      estimatedGross = (desiredNet + state.sepaCapAmount + radarFixed) / cappedDenominator;
    }
  }

  const baseCandidate = roundCents(estimatedGross);
  const candidateOffsets = [-0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03];

  let bestBreakdown: FeeBreakdown | null = null;
  let bestDelta = Number.POSITIVE_INFINITY;

  for (const offset of candidateOffsets) {
    const candidateGross = roundCents(Math.max(0.01, baseCandidate + offset));
    const breakdown = evaluateForwardFromGross(candidateGross, state);
    if (breakdown.netPayout >= desiredNet) {
      const delta = roundCents(breakdown.netPayout - desiredNet);
      if (delta < bestDelta) {
        bestDelta = delta;
        bestBreakdown = breakdown;
      }
    }
  }

  return bestBreakdown ?? evaluateForwardFromGross(baseCandidate, state);
}

export function computeComparisonMatrix(state: CalculatorState): ComparisonRow[] {
  const specs: Array<{ key: string; methodId: PaymentMethodId; forceFx: boolean }> = [
    { key: 'eu_standard', methodId: 'eu_standard', forceFx: false },
    { key: 'uk_card', methodId: 'uk_card', forceFx: false },
    { key: 'intl_card', methodId: 'intl_card', forceFx: false },
    { key: 'intl_fx', methodId: 'intl_card', forceFx: true },
    { key: 'sepa_debit', methodId: 'sepa_debit', forceFx: false },
    { key: 'us_standard', methodId: 'us_standard', forceFx: false },
  ];

  return specs.map((spec) => {
    const rate = PAYMENT_METHOD_RATES[spec.methodId];
    const scenarioState: CalculatorState = {
      ...state,
      paymentMethod: spec.methodId,
      fxConversionEnabled: spec.forceFx ? true : state.fxConversionEnabled,
      fxRatePercent: spec.forceFx ? 2.0 : state.fxRatePercent,
    };
    const result = calculateStripeBreakdown(scenarioState);
    const fxExtra = spec.forceFx ? 2.0 : state.fxConversionEnabled ? state.fxRatePercent : 0;
    const billingExtra = state.billingEnabled ? state.billingRatePercent : 0;
    const taxExtra = state.taxAddOnEnabled ? state.taxAddOnRatePercent : 0;
    const radarExtra = state.radarEnabled ? state.radarFixedFee : 0;

    return {
      key: spec.key,
      methodId: spec.methodId,
      forceFx: spec.forceFx,
      percentLabel: roundCents(rate.percent + fxExtra + billingExtra + taxExtra),
      fixedLabel: roundCents(rate.fixed + radarExtra),
      grossAmount: result.grossAmount,
      totalFee: result.totalFee,
      netPayout: result.netPayout,
      effectiveFeeRatePercent: result.effectiveFeeRatePercent,
      sepaCapApplied: result.sepaCapApplied,
    };
  });
}

export interface SavedScenario {
  id: string;
  createdAt: string;
  state: CalculatorState;
  grossAmount: number;
  netPayout: number;
  totalFee: number;
  effectiveFeeRatePercent: number;
}

export function encodeStateToHash(state: CalculatorState, lang: string): string {
  const params = new URLSearchParams();
  params.set('m', state.mode === 'forward' ? 'f' : 'r');
  params.set('a', String(roundCents(state.amount)));
  params.set('c', state.currency);
  params.set('pm', state.paymentMethod);
  if (state.paymentMethod === 'custom') {
    params.set('cp', String(state.customPercent));
    params.set('cf', String(state.customFixed));
  }
  if (state.paymentMethod === 'sepa_debit') {
    params.set('sc', state.sepaCapEnabled ? '1' : '0');
    params.set('sa', String(state.sepaCapAmount));
  }
  if (state.fxConversionEnabled) {
    params.set('fx', String(state.fxRatePercent));
  }
  if (state.billingEnabled) {
    params.set('bl', String(state.billingRatePercent));
  }
  if (state.radarEnabled) {
    params.set('rd', String(state.radarFixedFee));
  }
  if (state.taxAddOnEnabled) {
    params.set('tx', String(state.taxAddOnRatePercent));
  }
  if (state.invoiceVatEnabled) {
    params.set('vt', String(state.invoiceVatPercent));
  }
  if (state.concept.trim()) {
    params.set('cn', state.concept.trim().slice(0, 80));
  }
  if (lang && lang !== 'en') {
    params.set('l', lang);
  }
  return `#p=${encodeURIComponent(params.toString())}`;
}

export function decodeStateFromHash(hash: string): {
  patch: Partial<CalculatorState>;
  lang?: string;
} | null {
  if (!hash || !hash.startsWith('#p=')) return null;
  try {
    const raw = decodeURIComponent(hash.slice(3));
    const params = new URLSearchParams(raw);
    const patch: Partial<CalculatorState> = {};

    const m = params.get('m');
    if (m === 'f' || m === 'r') patch.mode = m === 'f' ? 'forward' : 'reverse';

    const a = Number(params.get('a'));
    if (Number.isFinite(a) && a >= 0) patch.amount = roundCents(a);

    const c = params.get('c');
    if (c === 'EUR' || c === 'USD' || c === 'GBP') patch.currency = c;

    const pm = params.get('pm') as PaymentMethodId | null;
    if (pm && pm in PAYMENT_METHOD_RATES) patch.paymentMethod = pm;

    if (params.has('cp')) {
      const cp = Number(params.get('cp'));
      if (Number.isFinite(cp)) patch.customPercent = clampNonNegative(cp, 50);
    }
    if (params.has('cf')) {
      const cf = Number(params.get('cf'));
      if (Number.isFinite(cf)) patch.customFixed = clampNonNegative(cf, 100);
    }
    if (params.has('sc')) {
      patch.sepaCapEnabled = params.get('sc') === '1';
    }
    if (params.has('sa')) {
      const sa = Number(params.get('sa'));
      if (Number.isFinite(sa)) patch.sepaCapAmount = clampNonNegative(sa, 500);
    }
    if (params.has('fx')) {
      const fx = Number(params.get('fx'));
      patch.fxConversionEnabled = true;
      if (Number.isFinite(fx)) patch.fxRatePercent = clampNonNegative(fx, 25);
    }
    if (params.has('bl')) {
      const bl = Number(params.get('bl'));
      patch.billingEnabled = true;
      if (Number.isFinite(bl)) patch.billingRatePercent = clampNonNegative(bl, 25);
    }
    if (params.has('rd')) {
      const rd = Number(params.get('rd'));
      patch.radarEnabled = true;
      if (Number.isFinite(rd)) patch.radarFixedFee = clampNonNegative(rd, 50);
    }
    if (params.has('tx')) {
      const tx = Number(params.get('tx'));
      patch.taxAddOnEnabled = true;
      if (Number.isFinite(tx)) patch.taxAddOnRatePercent = clampNonNegative(tx, 25);
    }
    if (params.has('vt')) {
      const vt = Number(params.get('vt'));
      patch.invoiceVatEnabled = true;
      if (Number.isFinite(vt)) patch.invoiceVatPercent = clampNonNegative(vt, 100);
    }
    if (params.has('cn')) {
      patch.concept = (params.get('cn') || '').slice(0, 80);
    }

    const lang = params.get('l') || undefined;
    return { patch, lang };
  } catch {
    return null;
  }
}
