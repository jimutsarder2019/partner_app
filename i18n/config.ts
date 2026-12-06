import languages from '../data/languages.json';

export const locales = Object.keys(languages) as (keyof typeof languages)[];
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';
