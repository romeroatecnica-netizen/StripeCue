import { useEffect, useMemo, useState } from 'react';
import { Globe, Printer } from 'lucide-react';
import {
  calculateStripeBreakdown,
  computeComparisonMatrix,
  CURRENCY_META,
  decodeStateFromHash,
  DEFAULT_CALCULATOR_STATE,
  encodeStateToHash,
  type CalculatorState,
  type PaymentMethodId,
  type SavedScenario,
} from './utils/stripeEngine';
import {
  CANONICAL_ORIGIN,
  getCanonicalUrl,
  isRtlLanguage,
  SUPPORTED_LANGUAGES,
  updateDocumentSeo,
  type LanguageCode,
} from './utils/seo';
import { detectInitialLanguage, TRANSLATIONS } from './i18n';
import { CalculatorWorkspace } from './components/CalculatorWorkspace';
import { ComparisonMatrix } from './components/ComparisonMatrix';
import { AffiliateGearSection } from './components/AffiliateGearSection';
import { EditorialSeoSection } from './components/EditorialSeoSection';

const STORAGE_STATE_KEY = 'stripecue_state_v1';
const STORAGE_SAVED_KEY = 'stripecue_saved_v1';
const STORAGE_LANG_KEY = 'stripecue_lang';

function loadInitialCalculatorState(): CalculatorState {
  if (typeof window === 'undefined') return DEFAULT_CALCULATOR_STATE;

  const decoded = decodeStateFromHash(window.location.hash);
  if (decoded?.patch) {
    return { ...DEFAULT_CALCULATOR_STATE, ...decoded.patch };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CalculatorState>;
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_CALCULATOR_STATE, ...parsed };
      }
    }
  } catch {
    // ignore corrupted local storage
  }

  return DEFAULT_CALCULATOR_STATE;
}

function loadSavedScenarios(): SavedScenario[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 25) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(() => detectInitialLanguage());
  const [state, setState] = useState<CalculatorState>(() => loadInitialCalculatorState());
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(() => loadSavedScenarios());
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const t = TRANSLATIONS[lang];
  const rtl = isRtlLanguage(lang);

  // Sync SEO meta, canonical link, JSON-LD, lang, and dir whenever language changes
  useEffect(() => {
    updateDocumentSeo(lang, t.seo);
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore storage failure
    }
  }, [lang, t.seo]);

  // Persist active calculator state automatically in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage failure
    }
  }, [state]);

  // Persist saved scenarios in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedScenarios));
    } catch {
      // ignore storage failure
    }
  }, [savedScenarios]);

  const breakdown = useMemo(() => calculateStripeBreakdown(state), [state]);
  const comparisonRows = useMemo(() => computeComparisonMatrix(state), [state]);

  const handleStateChange = (patch: Partial<CalculatorState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const handleLanguageChange = (newLang: LanguageCode) => {
    setLang(newLang);
    try {
      const url = new URL(window.location.href);
      if (newLang === 'en') {
        url.searchParams.delete('lang');
      } else {
        url.searchParams.set('lang', newLang);
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore history errors
    }
  };

  const handleSelectComparisonMethod = (method: PaymentMethodId, forceFx: boolean) => {
    setState((prev) => ({
      ...prev,
      paymentMethod: method,
      fxConversionEnabled: forceFx ? true : method === 'intl_card' ? false : prev.fxConversionEnabled,
      fxRatePercent: forceFx ? 2.0 : prev.fxRatePercent,
    }));
  };

  const handleReset = () => {
    setState(DEFAULT_CALCULATOR_STATE);
    if (window.location.hash.startsWith('#p=')) {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
  };

  const handleSaveScenario = () => {
    const entry: SavedScenario = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      state: { ...state },
      grossAmount: breakdown.grossAmount,
      netPayout: breakdown.netPayout,
      totalFee: breakdown.totalFee,
      effectiveFeeRatePercent: breakdown.effectiveFeeRatePercent,
    };
    setSavedScenarios((prev) => [entry, ...prev].slice(0, 25));
  };

  const handleLoadScenario = (scenario: SavedScenario) => {
    setState({ ...DEFAULT_CALCULATOR_STATE, ...scenario.state });
  };

  const handleDeleteScenario = (id: string) => {
    setSavedScenarios((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearScenarios = () => {
    setSavedScenarios([]);
  };

  const shareUrl = useMemo(() => {
    const hash = encodeStateToHash(state, lang);
    const base = getCanonicalUrl(lang);
    return `${base}${hash}`;
  }, [state, lang]);

  const handleCopyShareLink = async (): Promise<boolean> => {
    try {
      window.history.replaceState({}, '', encodeStateToHash(state, lang));
    } catch {
      // ignore
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      return true;
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    }
  };

  const whatsappHref = useMemo(() => {
    const sym = CURRENCY_META[state.currency].symbol;
    const text = t.actions.whatsappMessageTemplate
      .replace('{concept}', state.concept.trim() || t.methods[state.paymentMethod].name)
      .replace('{gross}', `${breakdown.grossAmount.toFixed(2)} ${sym}`)
      .replace('{fee}', `${breakdown.totalFee.toFixed(2)} ${sym}`)
      .replace('{eff}', breakdown.effectiveFeeRatePercent.toFixed(2))
      .replace('{net}', `${breakdown.netPayout.toFixed(2)} ${sym}`);
    return `https://wa.me/?text=${encodeURIComponent(`${text}\n${shareUrl}`)}`;
  }, [state, breakdown, t, shareUrl]);

  const handleExportJson = () => {
    const payload = {
      app: 'StripeCue',
      canonicalOrigin: CANONICAL_ORIGIN,
      exportedAt: new Date().toISOString(),
      activeState: state,
      activeBreakdown: breakdown,
      savedScenarios,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stripecue-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.activeState && typeof parsed.activeState === 'object') {
          setState({ ...DEFAULT_CALCULATOR_STATE, ...parsed.activeState });
        }
        if (Array.isArray(parsed.savedScenarios)) {
          const valid = parsed.savedScenarios.filter(
            (s: unknown): s is SavedScenario =>
              s !== null && typeof s === 'object' && 'state' in s && 'id' in s
          );
          setSavedScenarios(valid.slice(0, 25));
        }
        setImportStatus({ type: 'success', message: t.actions.importSuccessMsg });
        window.setTimeout(() => setImportStatus(null), 3000);
      } catch {
        setImportStatus({ type: 'error', message: t.actions.importErrorMsg });
        window.setTimeout(() => setImportStatus(null), 3500);
      }
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    const escapeCsv = (val: string | number) => `"${String(val).replaceAll('"', '""')}"`;
    const rows: string[][] = [
      ['StripeCue Export', new Date().toISOString(), state.currency, state.mode, state.concept],
      [],
      ['Method / Origin', 'Rate Schedule', 'Gross Amount', 'Total Fee', 'Net Payout', 'Effective Fee Rate %'],
      ...comparisonRows.map((row) => [
        row.key === 'intl_fx' ? t.comparison.intlFxLabel : t.methods[row.methodId].name,
        `${row.percentLabel.toFixed(2)}% + ${row.fixedLabel.toFixed(2)} ${CURRENCY_META[state.currency].symbol}`,
        row.grossAmount.toFixed(2),
        row.totalFee.toFixed(2),
        row.netPayout.toFixed(2),
        `${row.effectiveFeeRatePercent.toFixed(2)}%`,
      ]),
    ];

    const csvContent = rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stripecue-comparison-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: Brand wordmark — 4 single-line nav links — Language + Print CTA */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#calculator"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
          >
            StripeCue
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#calculator"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.calculator}
            </a>
            <a
              href="#comparison"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.comparison}
            </a>
            <a
              href="#formula"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.formula}
            </a>
            <a
              href="#faq"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="lang-switcher" className="sr-only">
              Language
            </label>
            <div className="relative flex items-center">
              <Globe
                className="w-3.5 h-3.5 text-slate-500 absolute start-2.5 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="lang-switcher"
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                className="rounded-lg border border-slate-200 bg-white ps-8 pe-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {TRANSLATIONS[code].nativeName} ({code.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.nav.printCta}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Hero Header */}
        <section className="space-y-3 max-w-4xl">
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            {t.hero.h1}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            {t.hero.subtitle}
          </p>
          <p className="text-xs text-slate-500 font-medium no-print">{t.hero.privacyNote}</p>
        </section>

        {/* Interactive Calculator Workspace */}
        <CalculatorWorkspace
          state={state}
          breakdown={breakdown}
          savedScenarios={savedScenarios}
          onChange={handleStateChange}
          onReset={handleReset}
          onSaveScenario={handleSaveScenario}
          onLoadScenario={handleLoadScenario}
          onDeleteScenario={handleDeleteScenario}
          onClearScenarios={handleClearScenarios}
          onCopyShareLink={handleCopyShareLink}
          whatsappHref={whatsappHref}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onExportCsv={handleExportCsv}
          onPrint={handlePrint}
          importStatus={importStatus}
          t={t}
        />

        {/* Card Origin & Payment Method Comparison Table */}
        <ComparisonMatrix
          rows={comparisonRows}
          currency={state.currency}
          activeMethod={state.paymentMethod}
          activeFx={state.fxConversionEnabled}
          activeTotalFee={breakdown.totalFee}
          onSelectMethod={handleSelectComparisonMethod}
          t={t}
        />

        {/* Contextual Affiliate Hardware/Office Gear */}
        <AffiliateGearSection t={t} />

        {/* Editorial SEO Guides & FAQ */}
        <EditorialSeoSection t={t} />
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <span>{t.footer.copyright}</span>
          <div className="flex items-center gap-1.5">
            <span>{t.footer.canonicalNotice}</span>
            <a
              href={getCanonicalUrl(lang)}
              className="font-mono text-slate-700 hover:text-[#1E40AF] underline underline-offset-2"
            >
              {getCanonicalUrl(lang)}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
