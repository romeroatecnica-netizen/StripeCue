import { ExternalLink } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/types';

interface AffiliateGearSectionProps {
  t: TranslationDictionary;
}

export function AffiliateGearSection({ t }: AffiliateGearSectionProps) {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 no-print">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
        <h2 className="text-base font-bold text-slate-900">{t.affiliate.title}</h2>
        <span className="text-xs text-slate-500">{t.affiliate.disclosure}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {t.affiliate.items.map((item) => {
          const href = `https://www.amazon.es/s?k=${encodeURIComponent(item.query)}&tag=bastelar-21`;
          return (
            <a
              key={item.title}
              href={href}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="group block rounded-lg border border-slate-200 bg-slate-50/70 p-4 hover:bg-white hover:border-slate-300 transition-colors"
            >
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#1E40AF] transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF]">
                <span>{t.affiliate.ctaLabel}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
