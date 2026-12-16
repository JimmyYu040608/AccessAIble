import { useTranslation } from "react-i18next"

export default function LandingPage() {
  const { t } = useTranslation()
  return <h1>{t("landing-page")}</h1>
}