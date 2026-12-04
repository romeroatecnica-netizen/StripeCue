import type { ComparisonRow, CurrencyCode, PaymentMethodId } from '../utils/stripeEngine';
import { CURRENCY_META } from '../utils/stripeEngine';
import type { TranslationDictionary } from '../i18n/types';
import { Check } from 'lucide-react';

interface ComparisonMatrixProps {
  rows: ComparisonRow[];
  currency: CurrencyCode;
  activeMethod: PaymentMethodId;
  activeFx: boolean;
  activeTotalFee: number;
  onSelectMethod: (method: PaymentMethodId, forceFx: boolean) => void;
  t: TranslationDictionary;
}

export function ComparisonMatrix({
  rows,
  currency,
  activeMethod,
  activeFx,
  activeTotalFee,
  onSelectMethod,
  t,
}: ComparisonMatrixProps) {
  const symbol = CURRENCY_META[currency].symbol;
  const fmt = (n: number) => `${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${symbol}`;

  const sepaRow = rows.find((r) => r.methodId === 'sepa_debit');
  const sepaSavings = sepaRow ? Math.max(0, activeTotalFee - sepaRow.totalFee) : 0;

  return (
    <section
      id="comparison"
      className="bg-white border border-slate-200 rounded-xl p-6 print-break-avoid print-flat"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t.comparison.title}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.comparison.subtitle}</p>
        </div>

        {sepaSavings > 0.05 && activeMethod !== 'sepa_debit' && (
          <div className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-2 shrink-0">
            <span>{t.comparison.sepaSavingsCallout}</span>
            <span className="font-mono-tabular font-bold text-emerald-700">{fmt(sepaSavings)}</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
              <th className="text-start py-3 pe-4">{t.comparison.colMethod}</th>
              <th className="text-end py-3 px-3 whitespace-nowrap">{t.comparison.colRate}</th>
              <th className="text-end py-3 px-3 whitespace-nowrap">{t.comparison.colGross}</th>
              <th className="text-end py-3 px-3 whitespace-nowrap">{t.comparison.colFee}</th>
              <th className="text-end py-3 px-3 whitespace-nowrap">{t.comparison.colNet}</th>
              <th className="text-end py-3 ps-3 whitespace-nowrap">{t.comparison.colEffective}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => {
              const isExactMatch =
                row.key === 'intl_fx'
                  ? activeMethod === 'intl_card' && activeFx
                  : row.methodId === activeMethod && !(activeMethod === 'intl_card' && activeFx);

              const label =
                row.key === 'intl_fx' ? t.comparison.intlFxLabel : t.methods[row.methodId].name;

              const isHighEff = row.effectiveFeeRatePercent >= 4.0;

              return (
                <tr
                  key={row.key}
                  onClick={() => onSelectMethod(row.methodId, row.forceFx)}
                  className={`cursor-pointer transition-colors ${
                    isExactMatch
                      ? 'bg-[#EFF6FF] text-slate-900'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <td className="py-3 pe-4 font-medium">
                    <div className="flex items-center gap-2">
                      <span>{label}</span>
                      {isExactMatch && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF]">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.comparison.activeRowLabel}</span>
                        </span>
                      )}
                      {row.sepaCapApplied && (
                        <span className="text-xs text-emerald-700 font-medium">
                          · {t.outputs.sepaCapAppliedNote}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-end font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                    {row.percentLabel.toFixed(2)}% + {row.fixedLabel.toFixed(2)} {symbol}
                  </td>
                  <td className="py-3 px-3 text-end font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                    {fmt(row.grossAmount)}
                  </td>
                  <td className="py-3 px-3 text-end font-mono-tabular text-amber-700 whitespace-nowrap">
                    -{fmt(row.totalFee)}
                  </td>
                  <td className="py-3 px-3 text-end font-mono-tabular font-semibold text-emerald-700 whitespace-nowrap">
                    {fmt(row.netPayout)}
                  </td>
                  <td
                    className={`py-3 ps-3 text-end font-mono-tabular font-semibold whitespace-nowrap ${
                      isHighEff ? 'text-amber-700' : 'text-slate-700'
                    }`}
                  >
                    {row.effectiveFeeRatePercent.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
