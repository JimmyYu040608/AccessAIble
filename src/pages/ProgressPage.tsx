import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { useTranslation } from "react-i18next"
import { ApiError, cancelTask, getTask } from "@/api/client"
import type { Task, TaskRound, TaskViewport } from "@/api/types"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { removeTaskId } from "@/taskIds"
import { cn } from "cn"

const POLL_MS = 1000

const ROUNDS: TaskRound[] = [
  "predefined",
  "custom_workflow",
  "freestyle",
]

const VIEWPORTS: TaskViewport[] = [
  "desktop-chromium",
  "desktop-webkit",
  "phone-chromium",
  "phone-webkit",
]

type CellState = "waiting" | "inProgress" | "finished" | "skipped"

// Infers one case cell from the current round, browser setup, and custom workflow
function caseState(task: Task, round: TaskRound, viewport: TaskViewport): CellState {
  if (task.access !== "account" && (round === "custom_workflow" || round === "freestyle")) {
    return "skipped"
  }
  if (round === "custom_workflow" && task.customWorkflow.trim() === "") {
    return "skipped"
  }
  if (task.state === "queued") {
    return "waiting"
  }
  if (task.state === "finished") {
    return "finished"
  }

  const currentRound = ROUNDS.indexOf(task.round as TaskRound)
  const currentViewport = VIEWPORTS.indexOf(task.viewport as TaskViewport)
  const roundIndex = ROUNDS.indexOf(round)
  const viewportIndex = VIEWPORTS.indexOf(viewport)

  if (currentRound < 0 || currentViewport < 0) {
    return "waiting"
  }
  if (roundIndex < currentRound) {
    return "finished"
  }
  if (roundIndex > currentRound) {
    return "waiting"
  }
  if (viewportIndex < currentViewport) {
    return "finished"
  }
  if (viewportIndex === currentViewport) {
    return "inProgress"
  }
  return "waiting"
}

// Shows the first eight characters of a task id
function shortTaskId(taskId: string): string {
  return taskId.slice(0, 8)
}

// Shows queue position or live status for one task, and offers cancel
export default function ProgressPage() {
  const { t } = useTranslation()
  const { taskId = "" } = useParams()
  const [status, setStatus] = useState<Task | null>(null)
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

    // Loads status once and schedules the next poll while the task is active
    async function poll() {
      try {
        const next = await getTask(taskId)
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

  // Cancels the task, drops the stored id, and shows that no report was kept
  async function onCancel() {
    if (!taskId) {
      return
    }
    setCancelling(true)
    setCancelError("")
    try {
      await cancelTask(taskId)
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

  const heading = cancelled
    ? t("progress.cancelledTitle")
    : unavailable
      ? t("progress.unavailable")
      : status?.state === "queued"
        ? t("progress.queuedTitle")
        : status?.state === "finished"
          ? t("progress.finishedTitle")
          : t("progress.title")

  const canCancel =
    !cancelled &&
    !unavailable &&
    (status?.state === "queued" || status?.state === "running" || (!status && loadError))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            {t("progress.eyebrow")}
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{heading}</h1>
          {status && !cancelled && !unavailable ? (
            <div className="text-sm text-muted-foreground">
              <p>{status.url}</p>
              <p>{t("progress.taskId", { id: shortTaskId(status.taskId) })}</p>
            </div>
          ) : null}
        </div>
        {status && !cancelled && !unavailable ? (
          <Badge variant="outline" className="h-7 rounded-md px-2.5">
            <span className="size-1.5 rounded-full bg-primary" />
            {t(`progress.states.${status.state}`)}
          </Badge>
        ) : null}
      </div>

      {cancelled ? <p>{t("progress.cancelled")}</p> : null}
      {!cancelled && loadError ? <p className="text-destructive">{loadError}</p> : null}
      {cancelError ? <p className="text-destructive">{cancelError}</p> : null}

      {!cancelled && !unavailable && status ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
          <Card className="rounded-md">
            <CardHeader>
              <CardTitle>{t("progress.currentCase")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border bg-muted/40 p-3">
                  <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    {t("progress.round")}
                  </p>
                  <p className="mt-1 font-medium">
                    {status.state === "queued" ? t("progress.queued") : roundLabel || "—"}
                  </p>
                </div>
                <div className="rounded-md border bg-muted/40 p-3">
                  <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    {t("progress.viewport")}
                  </p>
                  <p className="mt-1 font-medium">
                    {status.state === "queued" ? "—" : viewportLabel || "—"}
                  </p>
                </div>
              </div>

              {status.statusLine ? (
                <p className="text-sm text-muted-foreground">{status.statusLine}</p>
              ) : null}

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("progress.round")}</TableHead>
                    {VIEWPORTS.map((viewport) => (
                      <TableHead key={viewport}>
                        {t(`progress.viewports.${viewport}`)}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROUNDS.map((round) => (
                    <TableRow key={round}>
                      <TableCell className="font-medium">
                        {t(`progress.rounds.${round}`)}
                      </TableCell>
                      {VIEWPORTS.map((viewport) => {
                        const cell = caseState(status, round, viewport)
                        return (
                          <TableCell
                            key={viewport}
                            className={cn(
                              cell === "inProgress" && "font-medium text-foreground",
                              cell !== "inProgress" && "text-muted-foreground",
                            )}
                          >
                            {t(`progress.cells.${cell}`)}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {status.state === "finished" ? (
                <Link
                  to={`/reports/${taskId}`}
                  className={cn(buttonVariants({ size: "lg" }), "h-10 self-start px-4")}
                >
                  {t("progress.openReport")}
                </Link>
              ) : null}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
            <Card className="rounded-md">
              <CardHeader>
                <CardTitle>{t("progress.queueTitle")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-2xl font-semibold">
                  {t("progress.tasksAhead", { count: status.tasksAhead })}
                </p>
                <CardDescription>{t("progress.queueBody")}</CardDescription>
              </CardContent>
            </Card>

            {canCancel ? (
              <Card className="rounded-md">
                <CardHeader>
                  <CardTitle>{t("progress.cancelTitle")}</CardTitle>
                  <CardDescription>{t("progress.cancelBody")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void onCancel()}
                    disabled={cancelling}
                  >
                    {cancelling ? t("progress.cancelling") : t("progress.cancel")}
                  </Button>
                </CardContent>
              </Card>
            ) : null}

            <Card className="rounded-md">
              <CardHeader>
                <CardTitle>{t("progress.whenFinishedTitle")}</CardTitle>
                <CardDescription>{t("progress.whenFinishedBody")}</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      ) : null}

      <Link to="/tasks" className="text-sm underline-offset-4 hover:underline">
        {t("progress.backToForm")}
      </Link>
    </div>
  )
}
