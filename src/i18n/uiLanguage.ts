export const UI_LANGUAGES = [
  { code: "en", nativeName: "English" },
  { code: "zh-Hant", nativeName: "繁體中文" },
] as const

export type UiLanguage = (typeof UI_LANGUAGES)[number]["code"]

const UI_LANGUAGE_KEY = "accessaible.uiLanguage"

// Reports whether a stored value is one of the supported UI languages
export function isUiLanguage(value: string | null): value is UiLanguage {
  return UI_LANGUAGES.some((language) => language.code === value)
}

// Reads the UI language saved in this browser, defaulting to English
export function readUiLanguage(): UiLanguage {
  const stored = localStorage.getItem(UI_LANGUAGE_KEY)
  return isUiLanguage(stored) ? stored : "en"
}

// Saves the UI language chosen in this browser
export function saveUiLanguage(language: UiLanguage): void {
  localStorage.setItem(UI_LANGUAGE_KEY, language)
}

// Sets the document language to match the current UI language
export function applyDocumentLanguage(language: UiLanguage): void {
  document.documentElement.lang = language
}
