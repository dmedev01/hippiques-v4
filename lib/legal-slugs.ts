export const SLUGS = ['terms', 'privacy', 'responsible', 'limits', 'about', 'contact', 'faq'] as const
export type LegalSlug = (typeof SLUGS)[number]
