import { useTranslation } from "react-i18next"

export default function TaskPage() {
  const { t } = useTranslation()
  return <h1>{t("task-page")}</h1>
}