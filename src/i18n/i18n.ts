import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import en from "./locales/en.json"
import zhHant from "./locales/zh-Hant.json"
import { applyDocumentLanguage, readUiLanguage } from "./uiLanguage"

const initialLanguage = readUiLanguage()

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    "zh-Hant": { translation: zhHant },
  },
  lng: initialLanguage,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
})

applyDocumentLanguage(initialLanguage)

export default i18n
