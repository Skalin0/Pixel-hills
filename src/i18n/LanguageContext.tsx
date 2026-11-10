import { ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react'
import en, { type MessageKey } from './locales/en'
import rw from './locales/rw'

export type Lang = 'en' | 'rw'

const STORAGE_KEY = 'ph-lang'

interface LanguageValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
}

const LanguageContext = createContext<LanguageValue | null>(null)

export function fill(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = vars[name]
    return value === undefined ? '' : String(value)
  })
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'rw' ? 'rw' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = lang === 'rw' ? 'rw' : 'en'
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // The page still switches for this visit if storage is blocked.
    }
  }, [lang])

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => fill(lang === 'rw' ? rw[key] : en[key], vars),
    }),
    [lang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n(): LanguageValue {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useI18n must be used inside LanguageProvider')
  return value
}
