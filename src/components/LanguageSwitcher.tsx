import { Globe } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  applyDocumentLanguage,
  isUiLanguage,
  saveUiLanguage,
  UI_LANGUAGES,
  type UiLanguage,
} from "@/i18n/uiLanguage"

// Resolves the active interface language from i18n, defaulting to English
function currentUiLanguage(language: string): UiLanguage {
  return isUiLanguage(language) ? language : "en"
}

// Renders a globe menu that lists the supported interface languages
export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const currentLanguage = currentUiLanguage(i18n.language)

  // Switches the interface between English and Traditional Chinese
  function switchLanguage(nextLanguage: string) {
    if (!isUiLanguage(nextLanguage) || nextLanguage === currentLanguage) {
      return
    }

    void i18n.changeLanguage(nextLanguage)
    saveUiLanguage(nextLanguage)
    applyDocumentLanguage(nextLanguage)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground"
            aria-label={t("nav.switchLanguage")}
          />
        }
      >
        <Globe />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-40">
        <DropdownMenuRadioGroup
          value={currentLanguage}
          onValueChange={switchLanguage}
        >
          {UI_LANGUAGES.map((language) => (
            <DropdownMenuRadioItem
              key={language.code}
              value={language.code}
              label={language.nativeName}
              closeOnClick
            >
              {language.nativeName}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
