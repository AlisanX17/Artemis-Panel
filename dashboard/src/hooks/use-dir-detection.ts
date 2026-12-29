import { useTranslation } from 'react-i18next'

const RTL_LANGUAGES = new Set(['ar', 'fa', 'he', 'ur', 'ps', 'sd', 'ug', 'yi', 'ku'])

const useDirDetection = () => {
  const { i18n } = useTranslation()

  // i18next can briefly report the fallback language while a saved language
  // is being restored. Prefer the resolved language and normalize locale tags
  // such as fa-IR/fa-AF before deciding the sidebar and overlays direction.
  const language = (i18n.resolvedLanguage || i18n.language || '').toLowerCase()
  const baseLanguage = language.split(/[-_]/, 1)[0]

  if (RTL_LANGUAGES.has(baseLanguage)) return 'rtl'

  // Keep the document's explicit direction as a fallback for custom locales.
  if (typeof document !== 'undefined' && document.documentElement.dir === 'rtl') return 'rtl'

  return i18n.dir(language || undefined)
}

export default useDirDetection
