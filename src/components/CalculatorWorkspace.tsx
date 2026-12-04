import { useState, useRef } from 'react';
import {
  Check,
  Copy,
  AlertTriangle,
  Share2,
  Bookmark,
  Download,
  Upload,
  Printer,
  RotateCcw,
  FileSpreadsheet,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import type {
  CalculatorState,
  CurrencyCode,
  FeeBreakdown,
  PaymentMethodId,
  SavedScenario,
} from '../utils/stripeEngine';
import {
  CURRENCY_META,
  PAYMENT_METHOD_RATES,
  PRESET_CONFIGS,
  clampNonNegative,
} from '../utils/stripeEngine';
import type { TranslationDictionary } from '../i18n/types';
import { FeeDistributionChart, StripeCueSvg } from './StripeCueSvg';

interface CalculatorWorkspaceProps {
  state: CalculatorState;
  breakdown: FeeBreakdown;
  savedScenarios: SavedScenario[];
  onChange: (patch: Partial<CalculatorState>) => void;
  onReset: () => void;
  onSaveScenario: () => void;
  onLoadScenario: (scenario: SavedScenario) => void;
  onDeleteScenario: (id: string) => void;
  onClearScenarios: () => void;
  onCopyShareLink: () => Promise<boolean>;
  whatsappHref: string;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onExportCsv: () => void;
  onPrint: () => void;
  importStatus: { type: 'success' | 'error'; message: string } | null;
  t: TranslationDictionary;
}

const METHOD_ORDER: PaymentMethodId[] = [
  'eu_standard',
  'uk_card',
  'intl_card',
  'us_standard',
  'link_wallet',
  'sepa_debit',
  'custom',
];

export function CalculatorWorkspace({
  state,
  breakdown,
  savedScenarios,
  onChange,
  onReset,
  onSaveScenario,
  onLoadScenario,
  onDeleteScenario,
  onClearScenarios,
  onCopyShareLink,
  whatsappHref,
  onExportJson,
  onImportJson,
  onExportCsv,
  onPrint,
  importStatus,
  t,
}: CalculatorWorkspaceProps) {
  const [grossCopied, setGrossCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const symbol = CURRENCY_META[state.currency].symbol;
  const fmt = (n: number) =>
    n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const handleCopyGross = async () => {
    const rawValue = breakdown.grossAmount.toFixed(2);
    try {
      await navigator.clipboard.writeText(rawValue);
      setGrossCopied(true);
      window.setTimeout(() => setGrossCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = rawValue;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setGrossCopied(true);
      window.setTimeout(() => setGrossCopied(false), 2000);
    }
  };

  const handleCopyLink = async () => {
    const ok = await onCopyShareLink();
    if (ok) {
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
    }
  };

  const activePresetId = PRESET_CONFIGS.find(
    (p) =>
      p.patch.mode === state.mode &&
      p.patch.amount === state.amount &&
      p.patch.paymentMethod === state.paymentMethod &&
      Boolean(p.patch.fxConversionEnabled) === state.fxConversionEnabled &&
      Boolean(p.patch.billingEnabled) === state.billingEnabled
  )?.id;

  return (
    <section id="calculator" className="space-y-6">
      {/* Quick Presets Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 me-2 whitespace-nowrap">
            {t.presets.label}:
          </span>
          {PRESET_CONFIGS.map((preset) => {
            const label = t.presets[preset.id as keyof typeof t.presets] ?? preset.id;
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange(preset.patch)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Calculator Controls */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6 print-flat">
          {/* Mode Segmented Control */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="text-xs font-semibold text-slate-600">{t.inputs.modeLabel}</label>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer no-print"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.inputs.resetBtn}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => onChange({ mode: 'forward' })}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  state.mode === 'forward'
                    ? 'bg-white text-[#1E40AF] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.inputs.modeForward}
              </button>
              <button
                type="button"
                onClick={() => onChange({ mode: 'reverse' })}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  state.mode === 'reverse'
                    ? 'bg-white text-[#1E40AF] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.inputs.modeReverse}
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              {state.mode === 'forward' ? t.inputs.modeForwardHint : t.inputs.modeReverseHint}
            </p>
          </div>

          {/* Amount + Currency */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="amount-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {state.mode === 'forward'
                  ? t.inputs.amountForwardLabel
                  : t.inputs.amountReverseLabel}
              </label>
              <div className="relative">
                <input
                  id="amount-input"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={state.amount === 0 ? '' : state.amount}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value);
                    onChange({ amount: Number.isFinite(parsed) ? clampNonNegative(parsed) : 0 });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pe-10 text-lg font-bold font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
                />
                <span className="pointer-events-none absolute inset-y-0 end-3.5 flex items-center text-sm font-semibold text-slate-500">
                  {symbol}
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="currency-select"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {t.inputs.currencyLabel}
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg h-[46px]">
                {(['EUR', 'USD', 'GBP'] as CurrencyCode[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => onChange({ currency: cur })}
                    className={`text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      state.currency === cur
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {CURRENCY_META[cur].symbol}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Invoice / Payment Label */}
          <div>
            <label htmlFor="concept-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inputs.conceptLabel}
            </label>
            <input
              id="concept-input"
              type="text"
              maxLength={80}
              value={state.concept}
              placeholder={t.inputs.conceptPlaceholder}
              onChange={(e) => onChange({ concept: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            />
          </div>

          {/* Payment Method / Card Region */}
          <div>
            <label htmlFor="method-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inputs.methodLabel}
            </label>
            <select
              id="method-select"
              value={state.paymentMethod}
              onChange={(e) => onChange({ paymentMethod: e.target.value as PaymentMethodId })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            >
              {METHOD_ORDER.map((id) => (
                <option key={id} value={id}>
                  {t.methods[id].name} — {t.methods[id].region}
                </option>
              ))}
            </select>

            {/* Custom Rate Inputs */}
            {state.paymentMethod === 'custom' && (
              <div className="mt-3 grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    {t.inputs.customPercentLabel}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    step="0.05"
                    value={state.customPercent}
                    onChange={(e) =>
                      onChange({ customPercent: clampNonNegative(parseFloat(e.target.value) || 0, 50) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-mono-tabular text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    {t.inputs.customFixedLabel} ({symbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={state.customFixed}
                    onChange={(e) =>
                      onChange({ customFixed: clampNonNegative(parseFloat(e.target.value) || 0, 100) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-mono-tabular text-slate-900"
                  />
                </div>
              </div>
            )}

            {/* SEPA Cap Settings */}
            {state.paymentMethod === 'sepa_debit' && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.sepaCapEnabled}
                    onChange={(e) => onChange({ sepaCapEnabled: e.target.checked })}
                    className="rounded border-slate-300 text-[#1E40AF] focus:ring-[#1E40AF]"
                  />
                  <span>{t.inputs.sepaCapToggle}</span>
                </label>
                {state.sepaCapEnabled && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500">{t.inputs.sepaCapAmountLabel}</span>
                    <input
                      type="number"
                      min="0"
                      max="500"
                      step="0.5"
                      value={state.sepaCapAmount}
                      onChange={(e) =>
                        onChange({
                          sepaCapAmount: clampNonNegative(parseFloat(e.target.value) || 0, 500),
                        })
                      }
                      className="w-20 rounded-md border border-slate-300 px-2 py-1 text-xs font-mono-tabular text-end text-slate-900"
                    />
                    <span className="text-xs text-slate-500">{symbol}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Optional Stripe Add-ons & Invoice VAT */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <span className="block text-xs font-semibold text-slate-700">{t.inputs.addonsLabel}</span>

            {/* FX +2% */}
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.fxConversionEnabled}
                  onChange={(e) => onChange({ fxConversionEnabled: e.target.checked })}
                  className="rounded border-slate-300 text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span>{t.inputs.fxToggle}</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="25"
                  step="0.1"
                  disabled={!state.fxConversionEnabled}
                  value={state.fxRatePercent}
                  onChange={(e) =>
                    onChange({ fxRatePercent: clampNonNegative(parseFloat(e.target.value) || 0, 25) })
                  }
                  className="w-16 rounded-md border border-slate-300 px-2 py-1 text-xs font-mono-tabular text-end disabled:bg-slate-50 disabled:text-slate-400"
                />
                <span className="text-xs text-slate-500">%</span>
              </div>
            </div>

            {/* Stripe Billing */}
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.billingEnabled}
                  onChange={(e) => onChange({ billingEnabled: e.target.checked })}
                  className="rounded border-slate-300 text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span>{t.inputs.billingToggle}</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="25"
                  step="0.1"
                  disabled={!state.billingEnabled}
                  value={state.billingRatePercent}
                  onChange={(e) =>
                    onChange({
                      billingRatePercent: clampNonNegative(parseFloat(e.target.value) || 0, 25),
                    })
                  }
                  className="w-16 rounded-md border border-slate-300 px-2 py-1 text-xs font-mono-tabular text-end disabled:bg-slate-50 disabled:text-slate-400"
                />
                <span className="text-xs text-slate-500">%</span>
              </div>
            </div>

            {/* Stripe Radar */}
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.radarEnabled}
                  onChange={(e) => onChange({ radarEnabled: e.target.checked })}
                  className="rounded border-slate-300 text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span>{t.inputs.radarToggle}</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.01"
                  disabled={!state.radarEnabled}
                  value={state.radarFixedFee}
                  onChange={(e) =>
                    onChange({
                      radarFixedFee: clampNonNegative(parseFloat(e.target.value) || 0, 50),
                    })
                  }
                  className="w-16 rounded-md border border-slate-300 px-2 py-1 text-xs font-mono-tabular text-end disabled:bg-slate-50 disabled:text-slate-400"
                />
                <span className="text-xs text-slate-500">{symbol}</span>
              </div>
            </div>

            {/* Stripe Tax */}
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.taxAddOnEnabled}
                  onChange={(e) => onChange({ taxAddOnEnabled: e.target.checked })}
                  className="rounded border-slate-300 text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span>{t.inputs.taxToggle}</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="25"
                  step="0.1"
                  disabled={!state.taxAddOnEnabled}
                  value={state.taxAddOnRatePercent}
                  onChange={(e) =>
                    onChange({
                      taxAddOnRatePercent: clampNonNegative(parseFloat(e.target.value) || 0, 25),
                    })
                  }
                  className="w-16 rounded-md border border-slate-300 px-2 py-1 text-xs font-mono-tabular text-end disabled:bg-slate-50 disabled:text-slate-400"
                />
                <span className="text-xs text-slate-500">%</span>
              </div>
            </div>

            {/* Invoice VAT Split */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.invoiceVatEnabled}
                  onChange={(e) => onChange({ invoiceVatEnabled: e.target.checked })}
                  className="rounded border-slate-300 text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                <span>{t.inputs.invoiceVatToggle}</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  disabled={!state.invoiceVatEnabled}
                  value={state.invoiceVatPercent}
                  onChange={(e) =>
                    onChange({
                      invoiceVatPercent: clampNonNegative(parseFloat(e.target.value) || 0, 100),
                    })
                  }
                  className="w-16 rounded-md border border-slate-300 px-2 py-1 text-xs font-mono-tabular text-end disabled:bg-slate-50 disabled:text-slate-400"
                />
                <span className="text-xs text-slate-500">%</span>
              </div>
            </div>
          </div>

          {/* Local Notes */}
          <div className="pt-4 border-t border-slate-200">
            <label htmlFor="notes-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.inputs.notesLabel}
            </label>
            <textarea
              id="notes-input"
              rows={2}
              value={state.notes}
              placeholder={t.inputs.notesPlaceholder}
              onChange={(e) => onChange({ notes: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            />
          </div>
        </div>

        {/* Right Column: Live KPI Readouts, Quick Invoice Copy, Visuals & Actions */}
        <div className="lg:col-span-7 space-y-5">
          {/* Primary 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* KPI 1: Gross Amount + 1-Click Copy */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between print-break-avoid print-flat">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    {t.outputs.grossLabel}
                  </span>
                  <span className="text-xs font-mono-tabular text-[#1E40AF] font-medium">
                    {PAYMENT_METHOD_RATES[state.paymentMethod].id === 'custom'
                      ? `${state.customPercent}% + ${state.customFixed}`
                      : `${breakdown.combinedPercentRate.toFixed(2)}% + ${breakdown.combinedFixedFee.toFixed(2)} ${symbol}`}
                  </span>
                </div>
                <div className="mt-2 text-3xl font-bold font-mono-tabular text-slate-900 tracking-tight">
                  {fmt(breakdown.grossAmount)} {symbol}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {state.mode === 'reverse' ? t.outputs.grossSubReverse : t.outputs.grossSubForward}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyGross}
                className={`mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer no-print ${
                  grossCopied
                    ? 'bg-[#059669] text-white'
                    : 'bg-[#1E40AF] text-white hover:bg-[#1E3A8A]'
                }`}
              >
                {grossCopied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {t.outputs.copiedBtn} ({breakdown.grossAmount.toFixed(2)})
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {t.outputs.copyGrossBtn} ({breakdown.grossAmount.toFixed(2)})
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* KPI 2: Net Payout */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between print-break-avoid print-flat">
              <div>
                <span className="text-xs font-semibold text-slate-500">
                  {t.outputs.netPayoutLabel}
                </span>
                <div className="mt-2 text-3xl font-bold font-mono-tabular text-[#059669] tracking-tight">
                  {fmt(breakdown.netPayout)} {symbol}
                </div>
                <p className="mt-1 text-xs text-slate-500">{t.outputs.netPayoutSub}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span>{state.concept.trim() || t.inputs.conceptPlaceholder}</span>
                {breakdown.sepaCapApplied && (
                  <span className="font-semibold text-emerald-700">
                    {t.outputs.sepaCapAppliedNote}
                  </span>
                )}
              </div>
            </div>

            {/* KPI 3: Total Stripe Fee Breakdown */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 print-break-avoid print-flat">
              <span className="text-xs font-semibold text-slate-500">
                {t.outputs.totalFeeLabel}
              </span>
              <div className="mt-2 text-2xl font-bold font-mono-tabular text-[#D97706] tracking-tight">
                -{fmt(breakdown.totalFee)} {symbol}
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block">{t.outputs.percentFeePart}</span>
                  <span className="font-mono-tabular font-semibold text-slate-800">
                    {fmt(breakdown.percentageFeeTotal)} {symbol}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t.outputs.fixedFeePart}</span>
                  <span className="font-mono-tabular font-semibold text-slate-800">
                    {fmt(breakdown.fixedFeeTotal)} {symbol}
                  </span>
                </div>
              </div>
            </div>

            {/* KPI 4: Effective Fee Rate % */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 print-break-avoid print-flat">
              <span className="text-xs font-semibold text-slate-500">
                {t.outputs.effectiveRateLabel}
              </span>
              <div
                className={`mt-2 text-2xl font-bold font-mono-tabular tracking-tight flex items-center gap-2 ${
                  breakdown.isSevereEffectiveRate
                    ? 'text-[#B45309]'
                    : breakdown.isHighEffectiveRate
                      ? 'text-[#D97706]'
                      : 'text-slate-900'
                }`}
              >
                <span>{breakdown.effectiveFeeRatePercent.toFixed(2)}%</span>
                {breakdown.isHighEffectiveRate && (
                  <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0" aria-hidden="true" />
                )}
              </div>
              <p
                className={`mt-1 text-xs font-medium ${
                  breakdown.isHighEffectiveRate ? 'text-[#B45309]' : 'text-emerald-700'
                }`}
              >
                {breakdown.isSevereEffectiveRate
                  ? t.outputs.effectiveRateSevere
                  : breakdown.isHighEffectiveRate
                    ? t.outputs.effectiveRateWarning
                    : t.outputs.effectiveRateHealthy}
              </p>
              <p className="mt-2 pt-2 border-t border-slate-100 text-xs text-slate-500 font-mono-tabular">
                {breakdown.fixedShareOfFeePercent.toFixed(1)}% {t.outputs.fixedFeeShareNote}
              </p>
            </div>
          </div>

          {/* Optional VAT Breakdown Strip */}
          {state.invoiceVatEnabled && state.invoiceVatPercent > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 print-break-avoid print-flat">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">{t.outputs.vatBreakdownTitle}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{t.outputs.vatStripeNote}</p>
                </div>
                <div className="flex items-center gap-5 text-xs font-mono-tabular">
                  <div>
                    <span className="text-slate-500 block">{t.outputs.vatBaseLabel}</span>
                    <span className="font-semibold text-slate-900">
                      {fmt(breakdown.invoiceNetBase)} {symbol}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">
                      {t.outputs.vatTaxLabel} ({state.invoiceVatPercent}%)
                    </span>
                    <span className="font-semibold text-slate-900">
                      {fmt(breakdown.invoiceVatAmount)} {symbol}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stacked Bar Distribution SVG */}
          <FeeDistributionChart breakdown={breakdown} currency={state.currency} t={t} />

          {/* Architectural Settlement Flow SVG */}
          <StripeCueSvg breakdown={breakdown} currency={state.currency} t={t} />

          {/* Action Toolbar: Save, Share Link, WhatsApp, JSON, CSV, Print */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 no-print space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onSaveScenario}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.saveSnapshotBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {linkCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                    <span className="text-[#059669] font-semibold">{t.actions.shareCopiedMsg}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.actions.copyShareLinkBtn}</span>
                  </>
                )}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.shareWhatsappBtn}</span>
              </a>

              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.exportCsvBtn}</span>
              </button>

              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.exportJsonBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.importJsonBtn}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onImportJson(file);
                    e.target.value = '';
                  }
                }}
              />

              <button
                type="button"
                onClick={onPrint}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.printBtn}</span>
              </button>
            </div>

            {importStatus && (
              <p
                className={`text-xs font-medium ${
                  importStatus.type === 'success' ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {importStatus.message}
              </p>
            )}
          </div>

          {/* Saved Scenarios History (localStorage) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 no-print">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-900">{t.actions.savedTitle}</h3>
              {savedScenarios.length > 0 && (
                <button
                  type="button"
                  onClick={onClearScenarios}
                  className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                >
                  {t.actions.clearAllSavedBtn}
                </button>
              )}
            </div>

            {savedScenarios.length === 0 ? (
              <p className="text-xs text-slate-500">{t.actions.savedEmpty}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {savedScenarios.map((item) => {
                  const itemSymbol = CURRENCY_META[item.state.currency].symbol;
                  return (
                    <div
                      key={item.id}
                      className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">
                          {item.state.concept || t.methods[item.state.paymentMethod].name}
                        </div>
                        <div className="text-slate-500 font-mono-tabular mt-0.5">
                          {t.methods[item.state.paymentMethod].name} · {fmt(item.grossAmount)}{' '}
                          {itemSymbol} → {fmt(item.netPayout)} {itemSymbol} (
                          {item.effectiveFeeRatePercent.toFixed(2)}%)
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onLoadScenario(item)}
                          className="px-2.5 py-1 rounded border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer"
                        >
                          {t.actions.loadSavedBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScenario(item.id)}
                          aria-label={t.actions.deleteSavedBtn}
                          className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-slate-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
