import type { LanguageCode, SeoCopyBundle } from '../utils/seo';
import type { PaymentMethodId } from '../utils/stripeEngine';

export interface AffiliateCardItem {
  title: string;
  desc: string;
  query: string;
}

export interface TranslationDictionary {
  langName: string;
  nativeName: string;
  seo: SeoCopyBundle;
  nav: {
    calculator: string;
    comparison: string;
    formula: string;
    faq: string;
    printCta: string;
  };
  hero: {
    h1: string;
    subtitle: string;
    privacyNote: string;
  };
  presets: {
    label: string;
    eu_card: string;
    intl_fx: string;
    saas_sub: string;
    micropayment: string;
    sepa_b2b: string;
  };
  inputs: {
    modeLabel: string;
    modeForward: string;
    modeForwardHint: string;
    modeReverse: string;
    modeReverseHint: string;
    amountForwardLabel: string;
    amountReverseLabel: string;
    currencyLabel: string;
    conceptLabel: string;
    conceptPlaceholder: string;
    methodLabel: string;
    customPercentLabel: string;
    customFixedLabel: string;
    sepaCapToggle: string;
    sepaCapAmountLabel: string;
    addonsLabel: string;
    fxToggle: string;
    billingToggle: string;
    radarToggle: string;
    taxToggle: string;
    invoiceVatToggle: string;
    invoiceVatRateLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    resetBtn: string;
  };
  methods: Record<PaymentMethodId, { name: string; region: string }>;
  outputs: {
    grossLabel: string;
    grossSubForward: string;
    grossSubReverse: string;
    copyGrossBtn: string;
    copiedBtn: string;
    totalFeeLabel: string;
    percentFeePart: string;
    fixedFeePart: string;
    netPayoutLabel: string;
    netPayoutSub: string;
    effectiveRateLabel: string;
    effectiveRateHealthy: string;
    effectiveRateWarning: string;
    effectiveRateSevere: string;
    fixedFeeShareNote: string;
    sepaCapAppliedNote: string;
    vatBreakdownTitle: string;
    vatBaseLabel: string;
    vatTaxLabel: string;
    vatStripeNote: string;
    distributionTitle: string;
    distributionLegendNet: string;
    distributionLegendPercent: string;
    distributionLegendFixed: string;
    diagramTitle: string;
    diagramSubtitle: string;
  };
  comparison: {
    title: string;
    subtitle: string;
    colMethod: string;
    colRate: string;
    colGross: string;
    colFee: string;
    colNet: string;
    colEffective: string;
    intlFxLabel: string;
    sepaSavingsCallout: string;
    activeRowLabel: string;
  };
  actions: {
    saveSnapshotBtn: string;
    copyShareLinkBtn: string;
    shareCopiedMsg: string;
    shareWhatsappBtn: string;
    whatsappMessageTemplate: string;
    exportJsonBtn: string;
    importJsonBtn: string;
    exportCsvBtn: string;
    printBtn: string;
    savedTitle: string;
    savedEmpty: string;
    loadSavedBtn: string;
    deleteSavedBtn: string;
    clearAllSavedBtn: string;
    importErrorMsg: string;
    importSuccessMsg: string;
  };
  editorial: {
    formulaTitle: string;
    formulaIntro: string;
    formulaBoxLabel: string;
    formulaEquation: string;
    formulaExampleTitle: string;
    formulaExampleBody: string;
    micropaymentsTitle: string;
    micropaymentsBody: string;
    micropaymentsTip: string;
    scheduleTitle: string;
    scheduleIntro: string;
    scheduleHeaders: [string, string, string, string];
    scheduleRows: Array<[string, string, string, string]>;
    faqTitle: string;
    disclaimerTitle: string;
    disclaimerBody: string;
  };
  affiliate: {
    title: string;
    disclosure: string;
    ctaLabel: string;
    items: AffiliateCardItem[];
  };
  footer: {
    copyright: string;
    canonicalNotice: string;
  };
}

export type TranslationsMap = Record<LanguageCode, TranslationDictionary>;
