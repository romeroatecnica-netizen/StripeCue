import { useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/types';

interface EditorialSeoSectionProps {
  t: TranslationDictionary;
}

export function EditorialSeoSection({ t }: EditorialSeoSectionProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <article className="space-y-8 no-print">
      {/* 1. Reverse Gross-Up Mathematical Formula */}
      <section id="formula" className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {t.editorial.formulaTitle}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
          {t.editorial.formulaIntro}
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
          <span className="block text-xs font-semibold text-[#1E40AF] mb-2">
            {t.editorial.formulaBoxLabel}
          </span>
          <div className="text-base sm:text-lg font-mono-tabular font-bold text-slate-900">
            {t.editorial.formulaEquation}
          </div>
        </div>

        <div className="pt-2">
          <h3 className="text-base font-semibold text-slate-900 mb-1.5">
            {t.editorial.formulaExampleTitle}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">
            {t.editorial.formulaExampleBody}
          </p>
        </div>
      </section>

      {/* 2. Micropayments & Small Ticket Effective Fee Rate */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {t.editorial.micropaymentsTitle}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
          {t.editorial.micropaymentsBody}
        </p>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900 leading-relaxed">
          {t.editorial.micropaymentsTip}
        </div>
      </section>

      {/* 3. Indicative Rate Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {t.editorial.scheduleTitle}
        </h2>
        <p className="text-sm text-slate-600">{t.editorial.scheduleIntro}</p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                {t.editorial.scheduleHeaders.map((header) => (
                  <th key={header} className="text-start py-3 px-3 first:ps-0 last:pe-0">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {t.editorial.scheduleRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-3 pe-3 font-semibold text-slate-900 whitespace-nowrap">
                    {row[0]}
                  </td>
                  <td className="py-3 px-3 font-mono-tabular text-xs font-semibold text-[#1E40AF] whitespace-nowrap">
                    {row[1]}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{row[2]}</td>
                  <td className="py-3 ps-3 text-slate-600">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. FAQ Accordion */}
      <section id="faq" className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {t.editorial.faqTitle}
        </h2>
        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {t.seo.faqItems.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full py-4 flex items-center justify-between gap-4 text-start font-semibold text-sm sm:text-base text-slate-900 hover:text-[#1E40AF] transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 text-sm text-slate-600 leading-relaxed max-w-4xl">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Transparent Disclaimer */}
      <section className="bg-slate-100 border border-slate-200 rounded-xl p-5 flex items-start gap-3">
        <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h3 className="text-xs font-semibold text-slate-800">{t.editorial.disclaimerTitle}</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{t.editorial.disclaimerBody}</p>
        </div>
      </section>
    </article>
  );
}
