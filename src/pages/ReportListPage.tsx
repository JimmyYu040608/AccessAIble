import { useEffect, useState } from "react"
import { Link } from "react-router"
import { useTranslation } from "react-i18next"
import { ApiError, getRunStatus } from "@/api/client"
import { buttonVariants } from "@/components/ui/button"
import { readTaskIds } from "@/taskIds"
import { cn } from "cn"

type ListedRun = {
  taskId: string
  unavailable: boolean
}

// Lists the runs this browser started and marks missing ones as unavailable
export default function ReportListPage() {
  const { t } = useTranslation()
  const [taskIds] = useState(() => readTaskIds())
  const [runs, setRuns] = useState<ListedRun[]>([])
  const [checking, setChecking] = useState(() => readTaskIds().length > 0)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    if (taskIds.length === 0) {
      return
    }

    let stopped = false

    // Checks each stored id against the status route
    async function loadRuns() {
      const next: ListedRun[] = []
      let sawError = false

      for (const taskId of taskIds) {
        try {
          await getRunStatus(taskId)
          next.push({ taskId, unavailable: false })
        } catch (error) {
          if (error instanceof ApiError && error.status === 404) {
            next.push({ taskId, unavailable: true })
          } else {
            sawError = true
            next.push({ taskId, unavailable: false })
          }
        }
      }

      if (stopped) {
        return
      }
      setRuns(next)
      setLoadError(sawError ? t("reports.loadError") : "")
      setChecking(false)
    }

    void loadRuns()

    return () => {
      stopped = true
    }
  }, [t, taskIds])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-medium tracking-tight">
          {t("reports.title")}
        </h1>
        <p className="text-muted-foreground">{t("reports.intro")}</p>
      </div>

      {checking ? <p>{t("reports.checking")}</p> : null}
      {loadError ? <p className="text-destructive">{loadError}</p> : null}

      {!checking && runs.length === 0 ? (
        <div className="flex flex-col gap-3">
          <p>{t("reports.empty")}</p>
          <Link to="/tasks" className={cn(buttonVariants(), "self-start")}>
            {t("reports.start")}
          </Link>
        </div>
      ) : null}

      {!checking && runs.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {runs.map((run) => (
            <li
              key={run.taskId}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2"
            >
              <span className="font-mono text-sm">{run.taskId}</span>
              {run.unavailable ? (
                <span className="text-sm text-muted-foreground">{t("reports.unavailable")}</span>
              ) : (
                <Link
                  to={`/reports/${run.taskId}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  {t("reports.open")}
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
