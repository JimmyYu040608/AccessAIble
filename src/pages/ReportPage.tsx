import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { useTranslation } from "react-i18next"
import { ApiError, getReport, reportImageUrl } from "@/api/client"
import type { ReportObject } from "@/api/types"

// Collects image ids named by the stored report object
function reportImageIds(report: ReportObject): string[] {
  if (!Array.isArray(report.images)) {
    return []
  }
  return report.images.filter((value): value is string => typeof value === "string")
}

// Fetches one stored report and renders the placeholder view of that object
export default function ReportPage() {
  const { t } = useTranslation()
  const { taskId = "" } = useParams()
  const [report, setReport] = useState<ReportObject | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    if (!taskId) {
      return
    }

    let stopped = false

    // Loads the report object for this task id
    async function loadReport() {
      try {
        const next = await getReport(taskId)
        if (stopped) {
          return
        }
        setReport(next)
        setUnavailable(false)
        setLoadError("")
      } catch (error) {
        if (stopped) {
          return
        }
        setReport(null)
        if (error instanceof ApiError && error.status === 404) {
          setUnavailable(true)
          setLoadError("")
          return
        }
        setUnavailable(false)
        setLoadError(t("report.loadError"))
      }
    }

    void loadReport()

    return () => {
      stopped = true
    }
  }, [taskId, t])

  const imageIds = report ? reportImageIds(report) : []

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-heading text-2xl font-medium tracking-tight">
        {t("report.title")}
      </h1>

      {unavailable ? <p>{t("report.unavailable")}</p> : null}
      {loadError ? <p className="text-destructive">{loadError}</p> : null}

      {report ? (
        <div className="flex flex-col gap-4">
          <p>{t("report.stored")}</p>
          {imageIds.length > 0 ? (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-medium">{t("report.imagesTitle")}</h2>
              {imageIds.map((imageId) => (
                <img
                  key={imageId}
                  src={reportImageUrl(taskId, imageId)}
                  alt={imageId}
                  className="max-w-full rounded-lg border"
                />
              ))}
            </section>
          ) : null}
          <section className="flex flex-col gap-2">
            <h2 className="text-base font-medium">{t("report.objectTitle")}</h2>
            <pre className="overflow-x-auto rounded-lg border bg-muted/40 p-3 text-xs">
              {JSON.stringify(report, null, 2)}
            </pre>
          </section>
        </div>
      ) : null}

      <Link to="/reports" className="text-sm underline-offset-4 hover:underline">
        {t("report.backToList")}
      </Link>
    </div>
  )
}
