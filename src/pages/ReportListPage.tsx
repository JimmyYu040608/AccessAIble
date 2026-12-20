import { useEffect, useState } from "react"
import { Link } from "react-router"
import { useTranslation } from "react-i18next"
import { ApiError, getTask } from "@/api/client"
import type { ReportLanguage, TaskState } from "@/api/types"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { readTaskIds } from "@/taskIds"
import { cn } from "cn"

type ListedTask = {
  taskId: string
  unavailable: boolean
  url: string
  state: TaskState | ""
  reportLanguage: ReportLanguage | ""
}

// Shows the first eight characters of a task id
function shortTaskId(taskId: string): string {
  return taskId.slice(0, 8)
}

// Lists the tasks this browser started and marks missing ones as unavailable
export default function ReportListPage() {
  const { t } = useTranslation()
  const [taskIds] = useState(() => readTaskIds())
  const [tasks, setTasks] = useState<ListedTask[]>([])
  const [checking, setChecking] = useState(() => readTaskIds().length > 0)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    if (taskIds.length === 0) {
      return
    }

    let stopped = false

    // Checks each stored id against the status route
    async function loadTasks() {
      const next: ListedTask[] = []
      let sawError = false

      for (const taskId of taskIds) {
        try {
          const task = await getTask(taskId)
          next.push({
            taskId,
            unavailable: false,
            url: task.url,
            state: task.state,
            reportLanguage: task.reportLanguage,
          })
        } catch (error) {
          if (error instanceof ApiError && error.status === 404) {
            next.push({
              taskId,
              unavailable: true,
              url: "",
              state: "",
              reportLanguage: "",
            })
          } else {
            sawError = true
            next.push({
              taskId,
              unavailable: false,
              url: "",
              state: "",
              reportLanguage: "",
            })
          }
        }
      }

      if (stopped) {
        return
      }
      setTasks(next)
      setLoadError(sawError ? t("reports.loadError") : "")
      setChecking(false)
    }

    void loadTasks()

    return () => {
      stopped = true
    }
  }, [t, taskIds])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            {t("reports.eyebrow")}
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            {t("reports.title")}
          </h1>
          <p className="text-muted-foreground">{t("reports.intro")}</p>
        </div>
        <Link to="/tasks" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}>
          {t("reports.start")}
        </Link>
      </div>

      {checking ? <p>{t("reports.checking")}</p> : null}
      {loadError ? <p className="text-destructive">{loadError}</p> : null}

      {!checking && tasks.length === 0 ? (
        <div className="flex flex-col gap-3">
          <p>{t("reports.empty")}</p>
        </div>
      ) : null}

      {!checking && tasks.length > 0 ? (
        <div className="overflow-hidden rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("reports.site")}</TableHead>
                <TableHead>{t("reports.status")}</TableHead>
                <TableHead className="whitespace-normal">{t("reports.language")}</TableHead>
                <TableHead>
                  <span className="sr-only">{t("reports.open")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.taskId}>
                  <TableCell className="whitespace-normal">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-medium">
                        {task.unavailable
                          ? t("reports.unavailableSite")
                          : task.url || t("reports.unavailableSite")}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {shortTaskId(task.taskId)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="rounded-md">
                      {task.unavailable
                        ? t("reports.unavailable")
                        : task.state
                          ? t(`reports.${task.state}`)
                          : t("reports.unavailable")}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    {task.reportLanguage === "zh-Hant"
                      ? t("reports.languageZh")
                      : task.reportLanguage === "en"
                        ? t("reports.languageEn")
                        : "—"}
                  </TableCell>
                  <TableCell className="text-right whitespace-normal">
                    {task.unavailable ? (
                      "—"
                    ) : task.state === "finished" ? (
                      <Link
                        to={`/reports/${task.taskId}`}
                        className="text-sm font-medium underline-offset-4 hover:underline"
                      >
                        {t("reports.open")}
                      </Link>
                    ) : (
                      <Link
                        to={`/tasks/${task.taskId}`}
                        className="text-sm font-medium underline-offset-4 hover:underline"
                      >
                        {t("reports.viewProgress")}
                      </Link>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}

      <p className="text-sm text-muted-foreground">{t("reports.footer")}</p>
    </div>
  )
}
