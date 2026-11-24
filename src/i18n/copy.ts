import { useI18n } from './LanguageContext'

/**
 * Strings that belong to one lab, kept next to it.
 * Declare `en` first, then `const rw: typeof en = { … }` so both languages have the same keys.
 * The Kinyarwanda is a machine draft, like the rest of rw.ts.
 */
export interface Bilingual<T> {
  en: T
  rw: T
}

export function useCopy<T>(copy: Bilingual<T>): T {
  const { lang } = useI18n()
  return lang === 'rw' ? copy.rw : copy.en
}
