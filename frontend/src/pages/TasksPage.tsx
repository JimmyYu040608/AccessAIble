import { useTranslation } from "react-i18next"

export default function TasksPage() {
  const { t } = useTranslation()
  return <h1>{t("tasks")}</h1>
}