export const CANONICAL_ORIGIN = 'https://stripecue.bastelar.com';

export const SUPPORTED_LANGUAGES = [
  'en',
  'es',
  'fr',
  'de',
  'pt',
  'ar',
  'hi',
  'ru',
  'zh',
  'ja',
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number];

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ar';
}

export function getCanonicalUrl(lang: LanguageCode): string {
  return lang === 'en' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}/?lang=${lang}`;
}

export interface SeoCopyBundle {
  title: string;
  description: string;
  howToName: string;
  howToSteps: Array<{ name: string; text: string }>;
  faqItems: Array<{ q: string; a: string }>;
}

export function updateDocumentSeo(lang: LanguageCode, seo: SeoCopyBundle): void {
  const dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  document.documentElement.dir = dir;

  document.title = seo.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.content = content;
  };

  setMeta('meta[name="description"]', seo.description);
  setMeta('meta[property="og:title"]', seo.title);
  setMeta('meta[property="og:description"]', seo.description);
  setMeta('meta[name="twitter:title"]', seo.title);
  setMeta('meta[name="twitter:description"]', seo.description);

  const canonicalUrl = getCanonicalUrl(lang);
  setMeta('meta[property="og:url"]', canonicalUrl);

  const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalLink) {
    canonicalLink.href = canonicalUrl;
  }

  const jsonLdScript = document.getElementById('stripecue-jsonld');
  if (jsonLdScript) {
    const graph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'StripeCue',
          url: canonicalUrl,
          inLanguage: lang,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
          description: seo.description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'EUR',
          },
        },
        {
          '@type': 'HowTo',
          name: seo.howToName,
          inLanguage: lang,
          step: seo.howToSteps.map((step, idx) => ({
            '@type': 'HowToStep',
            position: idx + 1,
            name: step.name,
            text: step.text,
          })),
        },
        {
          '@type': 'FAQPage',
          inLanguage: lang,
          mainEntity: seo.faqItems.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    };
    jsonLdScript.textContent = JSON.stringify(graph);
  }
}
