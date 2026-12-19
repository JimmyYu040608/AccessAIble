import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { useTranslation } from "react-i18next"
import { ApiError, cancelRun, getRunStatus } from "@/api/client"
import type { RunStatus } from "@/api/types"
import { Button, buttonVariants } from "@/components/ui/button"
import { removeTaskId } from "@/taskIds"
import { cn } from "cn"

const POLL_MS = 1000

// Shows queue position or live status for one run, and offers cancel
export default function ProgressPage() {
  const { t } = useTranslation()
  const { taskId = "" } = useParams()
  const [status, setStatus] = useState<RunStatus | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [cancelled, setCancelled] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [cancelError, setCancelError] = useState("")
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (!taskId || cancelled) {
      return
    }

    let stopped = false
    let timer = 0

    // Loads status once and schedules the next poll while the run is active
    async function poll() {
      try {
        const next = await getRunStatus(taskId)
        if (stopped) {
          return
        }
        setStatus(next)
        setUnavailable(false)
        setLoadError("")
        if (next.state === "queued" || next.state === "running") {
          timer = window.setTimeout(() => {
            void poll()
          }, POLL_MS)
        }
      } catch (error) {
        if (stopped) {
          return
        }
        if (error instanceof ApiError && error.status === 404) {
          setUnavailable(true)
          setLoadError("")
          return
        }
        setLoadError(t("progress.loadError"))
        timer = window.setTimeout(() => {
          void poll()
        }, POLL_MS)
      }
    }

    void poll()

    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }, [taskId, cancelled, t])

  // Cancels the run, drops the stored id, and shows that no report was kept
  async function onCancel() {
    if (!taskId) {
      return
    }
    setCancelling(true)
    setCancelError("")
    try {
      await cancelRun(taskId)
      removeTaskId(taskId)
      setCancelled(true)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        removeTaskId(taskId)
        setCancelled(true)
      } else {
        setCancelError(t("progress.cancelError"))
      }
    } finally {
      setCancelling(false)
    }
  }

  const roundLabel =
    status?.round && t(`progress.rounds.${status.round}`, { defaultValue: status.round })
  const viewportLabel =
    status?.viewport &&
    t(`progress.viewports.${status.viewport}`, { defaultValue: status.viewport })

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-heading text-2xl font-medium tracking-tight">
        {t("progress.title")}
      </h1>

      {cancelled ? <p>{t("progress.cancelled")}</p> : null}
      {!cancelled && unavailable ? <p>{t("progress.unavailable")}</p> : null}
      {!cancelled && loadError ? <p className="text-destructive">{loadError}</p> : null}
      {cancelError ? <p className="text-destructive">{cancelError}</p> : null}

      {!cancelled && !unavailable && status?.state === "queued" ? (
        <div className="flex flex-col gap-1">
          <p>{t("progress.queued")}</p>
          <p>{t("progress.runsAhead", { count: status.runsAhead })}</p>
          {status.statusLine ? <p>{status.statusLine}</p> : null}
        </div>
      ) : null}

      {!cancelled && !unavailable && status?.state === "running" ? (
        <div className="flex flex-col gap-1">
          <p>{t("progress.running")}</p>
          <p>
            {t("progress.round")}: {roundLabel}
          </p>
          <p>
            {t("progress.viewport")}: {viewportLabel}
          </p>
          <p>
            {t("progress.statusLine")}: {status.statusLine}
          </p>
        </div>
      ) : null}

      {!cancelled && !unavailable && status?.state === "finished" ? (
        <div className="flex flex-col gap-3">
          <p>{t("progress.finished")}</p>
          <Link to={`/reports/${taskId}`} className={cn(buttonVariants(), "self-start")}>
            {t("progress.openReport")}
          </Link>
        </div>
      ) : null}

      {!cancelled &&
      !unavailable &&
      (status?.state === "queued" || status?.state === "running" || (!status && loadError)) ? (
        <Button type="button" variant="destructive" onClick={() => void onCancel()} disabled={cancelling}>
          {cancelling ? t("progress.cancelling") : t("progress.cancel")}
        </Button>
      ) : null}

      <Link to="/tasks" className="text-sm underline-offset-4 hover:underline">
        {t("progress.backToForm")}
      </Link>
    </div>
  )
}
