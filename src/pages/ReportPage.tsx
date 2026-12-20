import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { useTranslation } from "react-i18next"
import { ApiError, getReport, getTask, reportImageUrl } from "@/api/client"
import type { ReportObject, Task } from "@/api/types"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { cn } from "cn"

const CONTENTS = [
  { id: "conclusion", label: "report.conclusion" },
  { id: "workflow", label: "report.workflow" },
  { id: "findings", label: "report.findings" },
  { id: "incomplete", label: "report.incomplete" },
] as const

// Collects image ids named by the stored report object
function reportImageIds(report: ReportObject): string[] {
  if (!Array.isArray(report.images)) {
    return []
  }
  return report.images.filter((value): value is string => typeof value === "string")
}

// Reads a string field from the stored report when the schema already provides one
function reportText(report: ReportObject, key: string): string {
  const value = report[key]
  return typeof value === "string" ? value : ""
}

// Shows the host name from a site address
function siteHost(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

// Shows the first eight characters of a task id
function shortTaskId(taskId: string): string {
  return taskId.slice(0, 8)
}

// Fetches one stored report and renders the placeholder view of that object
export default function ReportPage() {
  const { t } = useTranslation()
  const { taskId = "" } = useParams()
  const [report, setReport] = useState<ReportObject | null>(null)
  const [task, setTask] = useState<Task | null>(null)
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
        try {
          const nextTask = await getTask(taskId)
          if (!stopped) {
            setTask(nextTask)
          }
        } catch {
          if (!stopped) {
            setTask(null)
          }
        }
      } catch (error) {
        if (stopped) {
          return
        }
        setReport(null)
        setTask(null)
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
  const conclusion = report ? reportText(report, "conclusion") : ""
  const languageLabel =
    task?.reportLanguage === "zh-Hant" ? t("report.languageZh") : t("report.languageEn")

  return (
    <div className="flex flex-col gap-6">
      {report ? (
        <>
          <Alert className="rounded-md border-warning-border bg-warning text-warning-foreground">
            <AlertDescription className="text-warning-foreground">
              {t("report.provisional")}
            </AlertDescription>
          </Alert>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                {t("report.eyebrow")}
              </p>
              <h1 className="font-heading text-3xl font-semibold tracking-tight">
                {task ? t("report.titleForSite", { site: siteHost(task.url) }) : t("report.title")}
              </h1>
              {task ? (
                <p className="text-sm text-muted-foreground">
                  {t("report.meta", {
                    url: task.url,
                    language: languageLabel,
                    id: shortTaskId(task.taskId),
                  })}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">{t("report.stored")}</p>
              )}
            </div>
            <Link
              to="/reports"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 px-4")}
            >
              {t("report.backToList")}
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start">
            <Card className="rounded-md">
              <CardHeader>
                <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  {t("report.contents")}
                </p>
              </CardHeader>
              <CardContent>
                <nav className="flex flex-col gap-2 text-sm">
                  {CONTENTS.map((item) => (
                    <a key={item.id} href={`#${item.id}`} className="hover:underline">
                      {t(item.label)}
                    </a>
                  ))}
                </nav>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-4">
              <Card id="conclusion" className="rounded-md">
                <CardHeader>
                  <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                    {t("report.conclusion")}
                  </p>
                  <CardTitle className="text-xl">{t("report.conclusionTitle")}</CardTitle>
                  <CardDescription>
                    {conclusion || t("report.conclusionBody")}
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card id="workflow" className="rounded-md">
                <CardHeader>
                  <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                    {t("report.workflow")}
                  </p>
                  <CardTitle className="text-xl">{t("report.workflowTitle")}</CardTitle>
                  <CardDescription>{t("report.workflowBody")}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-md border p-3">
                    <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                      {t("report.matchedTitle")}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">{t("report.matchedBody")}</p>
                  </div>
                  <div className="rounded-md border p-3">
                    <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                      {t("report.differedTitle")}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">{t("report.differedBody")}</p>
                  </div>
                </CardContent>
              </Card>

              <Card id="findings" className="rounded-md">
                <CardHeader>
                  <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                    {t("report.findings")}
                  </p>
                  <CardTitle className="text-xl">{t("report.findingsTitle")}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                  {imageIds.length > 0 ? (
                    imageIds.map((imageId) => (
                      <div key={imageId} className="grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
                        <div className="flex flex-col gap-2">
                          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                            {t("report.findingPlaceholder")}
                          </p>
                          <h2 className="font-medium">{imageId}</h2>
                          <p className="text-sm text-muted-foreground">
                            {t("report.findingShallowBody")}
                          </p>
                        </div>
                        <img
                          src={reportImageUrl(taskId, imageId)}
                          alt={imageId}
                          className="max-w-full rounded-md border"
                        />
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
                        <div className="flex flex-col gap-2">
                          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                            {t("report.findingPlaceholder")}
                          </p>
                          <h2 className="font-medium">{t("report.findingShallowTitle")}</h2>
                          <p className="text-sm text-muted-foreground">
                            {t("report.findingShallowBody")}
                          </p>
                        </div>
                        <div className="flex min-h-28 items-end rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
                          {t("report.screenshotPlaceholder")}
                        </div>
                      </div>
                      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
                        <div className="flex flex-col gap-2">
                          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                            {t("report.findingPlaceholder")}
                          </p>
                          <h2 className="font-medium">{t("report.findingDeepTitle")}</h2>
                          <p className="text-sm text-muted-foreground">
                            {t("report.findingDeepBody")}
                          </p>
                        </div>
                        <div className="flex min-h-28 items-end rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
                          {t("report.screenshotPlaceholder")}
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card id="incomplete" className="rounded-md">
                <CardHeader>
                  <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                    {t("report.incomplete")}
                  </p>
                  <CardTitle className="text-xl">{t("report.incompleteTitle")}</CardTitle>
                  <CardDescription>{t("report.incompleteBody")}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="rounded-md">
                    {t("report.timedOut")}
                  </Badge>
                  <Badge variant="outline" className="rounded-md">
                    {t("report.incompleteCase")}
                  </Badge>
                  <Badge variant="outline" className="rounded-md">
                    {t("report.blocked")}
                  </Badge>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            {t("report.eyebrow")}
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{t("report.title")}</h1>
          {unavailable ? <p>{t("report.unavailable")}</p> : null}
          {loadError ? <p className="text-destructive">{loadError}</p> : null}
          <Link
            to="/reports"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 self-start px-4")}
          >
            {t("report.backToList")}
          </Link>
        </div>
      )}
    </div>
  )
}
