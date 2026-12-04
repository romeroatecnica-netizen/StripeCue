import type { FeeBreakdown, CurrencyCode } from '../utils/stripeEngine';
import { CURRENCY_META } from '../utils/stripeEngine';
import type { TranslationDictionary } from '../i18n/types';

interface DistributionBarProps {
  breakdown: FeeBreakdown;
  currency: CurrencyCode;
  t: TranslationDictionary;
}

export function FeeDistributionChart({ breakdown, currency, t }: DistributionBarProps) {
  const symbol = CURRENCY_META[currency].symbol;
  const gross = Math.max(breakdown.grossAmount, 0.01);
  const netPct = breakdown.grossAmount > 0 ? Math.max(0, Math.min(100, (breakdown.netPayout / gross) * 100)) : 0;
  const varPct = breakdown.grossAmount > 0 ? Math.max(0, Math.min(100, (breakdown.percentageFeeTotal / gross) * 100)) : 0;
  const fixPct = breakdown.grossAmount > 0 ? Math.max(0, Math.min(100, (breakdown.fixedFeeTotal / gross) * 100)) : 0;

  // Normalize so SVG bar widths sum cleanly to 100
  const sum = netPct + varPct + fixPct || 100;
  const wNet = (netPct / sum) * 100;
  const wVar = (varPct / sum) * 100;
  const wFix = Math.max(0, 100 - wNet - wVar);

  const fmt = (n: number) => `${n.toFixed(2)} ${symbol}`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 print-break-avoid print-flat">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h3 className="text-sm font-semibold text-slate-900">{t.outputs.distributionTitle}</h3>
        <span className="text-xs font-mono-tabular text-slate-500">
          100.0% = {fmt(breakdown.grossAmount)}
        </span>
      </div>

      {/* Deterministic SVG stacked distribution bar */}
      <svg
        viewBox="0 0 600 32"
        className="w-full h-7 rounded-lg overflow-hidden bg-slate-100"
        role="img"
        aria-label={t.outputs.distributionTitle}
      >
        {breakdown.grossAmount > 0 ? (
          <>
            <rect x="0" y="0" width={wNet * 6} height="32" fill="#059669" />
            <rect x={wNet * 6} y="0" width={wVar * 6} height="32" fill="#1E40AF" />
            <rect x={(wNet + wVar) * 6} y="0" width={wFix * 6} height="32" fill="#D97706" />
          </>
        ) : (
          <rect x="0" y="0" width="600" height="32" fill="#E2E8F0" />
        )}
      </svg>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
        <div className="flex items-center justify-between gap-2 text-slate-700 py-1 px-2 rounded bg-slate-50">
          <span className="flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <rect width="10" height="10" rx="2" fill="#059669" />
            </svg>
            <span>{t.outputs.distributionLegendNet}</span>
          </span>
          <span className="font-mono-tabular font-medium text-slate-900">
            {fmt(breakdown.netPayout)} ({netPct.toFixed(1)}%)
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-slate-700 py-1 px-2 rounded bg-slate-50">
          <span className="flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <rect width="10" height="10" rx="2" fill="#1E40AF" />
            </svg>
            <span>{t.outputs.distributionLegendPercent}</span>
          </span>
          <span className="font-mono-tabular font-medium text-slate-900">
            {fmt(breakdown.percentageFeeTotal)} ({varPct.toFixed(1)}%)
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-slate-700 py-1 px-2 rounded bg-slate-50">
          <span className="flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <rect width="10" height="10" rx="2" fill="#D97706" />
            </svg>
            <span>{t.outputs.distributionLegendFixed}</span>
          </span>
          <span className="font-mono-tabular font-medium text-slate-900">
            {fmt(breakdown.fixedFeeTotal)} ({fixPct.toFixed(1)}%)
          </span>
        </div>
      </div>
    </div>
  );
}

interface StripeCueSvgProps {
  breakdown: FeeBreakdown;
  currency: CurrencyCode;
  t: TranslationDictionary;
}

export function StripeCueSvg({ breakdown, currency, t }: StripeCueSvgProps) {
  const symbol = CURRENCY_META[currency].symbol;
  const fmt = (n: number) => `${symbol}${n.toFixed(2)}`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 print-break-avoid print-flat">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h3 className="text-sm font-semibold text-slate-900">{t.outputs.diagramTitle}</h3>
        <span className="text-xs text-slate-500">{t.outputs.diagramSubtitle}</span>
      </div>

      <div dir="ltr">
        <svg
          viewBox="0 0 720 148"
          className="w-full h-auto"
          role="img"
          aria-label={t.outputs.diagramTitle}
        >
        <defs>
          <marker
            id="sc-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
          </marker>
        </defs>

        {/* Node 1: Gross Charge */}
        <rect x="8" y="18" width="204" height="112" rx="10" fill="#EFF6FF" stroke="#1E40AF" strokeWidth="1.5" />
        <text x="24" y="44" fontSize="11" fontWeight="600" fill="#1E40AF" fontFamily="Plus Jakarta Sans, sans-serif">
          GROSS INVOICE
        </text>
        <text x="24" y="78" fontSize="22" fontWeight="700" fill="#0F172A" fontFamily="JetBrains Mono, monospace">
          {fmt(breakdown.grossAmount)}
        </text>
        <text x="24" y="106" fontSize="11" fill="#475569" fontFamily="DM Sans, sans-serif">
          {breakdown.mode === 'reverse' ? 'Reverse Gross-Up' : 'Direct Charge'}
        </text>

        {/* Connector 1 -> 2 */}
        <line x1="216" y1="74" x2="252" y2="74" stroke="#64748B" strokeWidth="1.75" markerEnd="url(#sc-arrow)" />

        {/* Node 2: Stripe Fee Engine */}
        <rect x="258" y="18" width="204" height="112" rx="10" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.5" />
        <text x="274" y="44" fontSize="11" fontWeight="600" fill="#B45309" fontFamily="Plus Jakarta Sans, sans-serif">
          STRIPE DEDUCTION
        </text>
        <text x="274" y="78" fontSize="22" fontWeight="700" fill="#92400E" fontFamily="JetBrains Mono, monospace">
          -{fmt(breakdown.totalFee)}
        </text>
        <text x="274" y="106" fontSize="11" fill="#78350F" fontFamily="JetBrains Mono, monospace">
          {breakdown.combinedPercentRate.toFixed(2)}% + {fmt(breakdown.combinedFixedFee)} ({breakdown.effectiveFeeRatePercent.toFixed(2)}%)
        </text>

        {/* Connector 2 -> 3 */}
        <line x1="466" y1="74" x2="502" y2="74" stroke="#64748B" strokeWidth="1.75" markerEnd="url(#sc-arrow)" />

        {/* Node 3: Net Payout */}
        <rect x="508" y="18" width="204" height="112" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
        <text x="524" y="44" fontSize="11" fontWeight="600" fill="#047857" fontFamily="Plus Jakarta Sans, sans-serif">
          NET PAYOUT
        </text>
        <text x="524" y="78" fontSize="22" fontWeight="700" fill="#065F46" fontFamily="JetBrains Mono, monospace">
          {fmt(breakdown.netPayout)}
        </text>
        <text x="524" y="106" fontSize="11" fill="#047857" fontFamily="DM Sans, sans-serif">
          Bank Settlement
        </text>
        </svg>
      </div>
    </div>
  );
}
