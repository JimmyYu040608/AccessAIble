import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { useTranslation } from "react-i18next"
import { Plus } from "lucide-react"
import { createTask } from "@/api/client"
import type { ReportLanguage, TaskField } from "@/api/types"
import { useAuth } from "@/auth/useAuth"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { appendTaskId } from "@/taskIds"
import { isLocalOrPrivateUrl } from "@/privateAddress"
import { cn } from "cn"

type FieldRow = TaskField & { id: string }

// Builds an empty field row for the task form
function emptyField(id: string): FieldRow {
  return { id, name: "", value: "" }
}

// Collects the task inputs and starts a review
export default function TaskPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { session } = useAuth()
  const loggedIn = session !== null
  const [url, setUrl] = useState("")
  const [fields, setFields] = useState<FieldRow[]>([emptyField("field-1")])
  const [nextFieldNumber, setNextFieldNumber] = useState(2)
  const [customWorkflow, setCustomWorkflow] = useState("")
  const [reportLanguage, setReportLanguage] = useState<ReportLanguage>("en")
  const [acknowledged, setAcknowledged] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const privateUrl = isLocalOrPrivateUrl(url)

  const canStart =
    acknowledged &&
    url.trim() !== "" &&
    !privateUrl &&
    !submitting

  // Adds another empty field row
  function addField() {
    setFields((current) => [...current, emptyField(`field-${nextFieldNumber}`)])
    setNextFieldNumber((current) => current + 1)
  }

  // Updates one property of a field row
  function updateField(id: string, key: keyof TaskField, value: string) {
    setFields((current) =>
      current.map((field) => (field.id === id ? { ...field, [key]: value } : field)),
    )
  }

  // Removes a field row, keeping at least one empty row on the form
  function removeField(id: string) {
    setFields((current) => {
      const next = current.filter((field) => field.id !== id)
      if (next.length > 0) {
        return next
      }
      return [emptyField(`field-${nextFieldNumber}`)]
    })
    setNextFieldNumber((current) => current + 1)
  }

  // Keeps the chosen report language when the toggle group would otherwise clear
  function changeReportLanguage(nextValue: string[]) {
    const nextLanguage = nextValue[0]
    if (nextLanguage === "en" || nextLanguage === "zh-Hant") {
      setReportLanguage(nextLanguage)
    }
  }

  // Submits the form when the warning is acknowledged and the URL is public
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    // Keep the browser from reloading the page on form submit
    event.preventDefault()
    // Clear any error left from a previous submit attempt
    setError("")

    // Stop if the URL is empty
    if (!url.trim()) {
      setError(t("task.needUrl"))
      return
    }
    // Stop if the URL points at a local or private address
    if (privateUrl) {
      setError(t("task.urlPrivateBlocked"))
      return
    }
    // Stop if the warning checkbox is not checked
    if (!acknowledged) {
      setError(t("task.needAck"))
      return
    }

    // Disable the start button while the task is being created
    setSubmitting(true)
    try {
      // Send the trimmed form values to the backend and wait for the new task
      const created = await createTask({
        url: url.trim(),
        // Drop blank field rows, then trim the remaining name and value
        fields: fields
          .filter((field) => field.name.trim() || field.value.trim())
          .map((field) => ({
            name: field.name.trim(),
            value: field.value.trim(),
          })),
        customWorkflow: loggedIn ? customWorkflow.trim() : "",
        reportLanguage,
        warningAcknowledged: acknowledged,
      })
      // Remember the new task id so it can be listed later
      appendTaskId(created.taskId)
      // Open the page for the task that was just created
      navigate(`/tasks/${created.taskId}`)
    } catch {
      // Show a generic error if creating the task failed
      setError(t("task.createError"))
    } finally {
      // Re-enable the start button whether the request succeeded or failed
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {t("task.eyebrow")}
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{t("task.title")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("task.intro")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <Card className="rounded-md">
          <CardContent>
            <form className="flex flex-col gap-6" onSubmit={onSubmit}>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="site-address">{t("task.urlLabel")}</Label>
                <p className="text-sm text-muted-foreground">{t("task.urlHint")}</p>
                <Input
                  id="site-address"
                  className="h-10 bg-card"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder={t("task.urlPlaceholder")}
                  autoComplete="url"
                />
                {privateUrl ? (
                  <span className="text-sm text-destructive">{t("task.urlPrivateWarning")}</span>
                ) : null}
              </div>

              <fieldset className="flex flex-col gap-3">
                <legend className="text-sm font-medium">{t("task.fieldsTitle")}</legend>
                <p className="text-sm text-muted-foreground">{t("task.fieldsHint")}</p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("task.fieldName")}</TableHead>
                      <TableHead>{t("task.fieldValue")}</TableHead>
                      <TableHead className="w-24">
                        <span className="sr-only">{t("task.removeField")}</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field) => (
                      <TableRow key={field.id}>
                        <TableCell className="whitespace-normal">
                          <Input
                            className="h-9 bg-card"
                            value={field.name}
                            onChange={(event) => updateField(field.id, "name", event.target.value)}
                            placeholder={t("task.fieldName")}
                            aria-label={t("task.fieldName")}
                          />
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <Input
                            className="h-9 bg-card"
                            value={field.value}
                            onChange={(event) => updateField(field.id, "value", event.target.value)}
                            placeholder={t("task.fieldValue")}
                            aria-label={t("task.fieldValue")}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => removeField(field.id)}
                          >
                            {t("task.removeField")}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Button type="button" variant="outline" className="h-10 self-start px-4" onClick={addField}>
                  <Plus data-icon="inline-start" />
                  {t("task.addField")}
                </Button>
              </fieldset>

              <div className="relative flex flex-col gap-1.5">
                <div
                  className={cn("flex flex-col gap-1.5", !loggedIn && "pointer-events-none opacity-40")}
                  aria-hidden={!loggedIn}
                >
                  <Label htmlFor="custom-workflow">{t("task.customWorkflowLabel")}</Label>
                  <p className="text-sm text-muted-foreground">{t("task.customWorkflowHint")}</p>
                  <Textarea
                    id="custom-workflow"
                    className="min-h-24 bg-card"
                    value={customWorkflow}
                    onChange={(event) => setCustomWorkflow(event.target.value)}
                    placeholder={t("task.customWorkflowPlaceholder")}
                    disabled={!loggedIn}
                  />
                </div>
                {!loggedIn ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-md bg-muted/80 p-4 text-center">
                    <p className="text-sm font-medium">{t("task.customWorkflowLocked")}</p>
                    <Link
                      to="/login"
                      state={{ from: "/tasks" }}
                      className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
                    >
                      {t("task.customWorkflowLogin")}
                    </Link>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>{t("task.languageLabel")}</Label>
                <ToggleGroup
                  value={[reportLanguage]}
                  onValueChange={changeReportLanguage}
                  variant="outline"
                  spacing={2}
                >
                  <ToggleGroupItem value="en" className="h-10 px-4">
                    {t("task.languageEn")}
                  </ToggleGroupItem>
                  <ToggleGroupItem value="zh-Hant" className="h-10 px-4">
                    {t("task.languageZh")}
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <Alert className="rounded-md border-warning-border bg-warning px-3 py-3 text-warning-foreground">
                <AlertDescription className="flex items-start gap-2 text-warning-foreground">
                  <span className="flex h-5 shrink-0 items-center">
                    <Checkbox
                      id="ack-warning"
                      checked={acknowledged}
                      onCheckedChange={(checked) => setAcknowledged(checked === true)}
                    />
                  </span>
                  <Label htmlFor="ack-warning" className="font-normal leading-5 text-warning-foreground">
                    {t("task.ackLabel")}
                  </Label>
                </AlertDescription>
              </Alert>

              {privateUrl ? (
                <p className="text-sm text-destructive">{t("task.urlPrivateBlocked")}</p>
              ) : null}
              {error ? <p className="text-sm text-destructive">{error}</p> : null}

              <div className="flex flex-wrap justify-end gap-2">
                <Link to="/" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 px-4")}>
                  {t("task.cancel")}
                </Link>
                <Button type="submit" size="lg" className="h-10 px-4" disabled={!canStart}>
                  {submitting ? t("task.starting") : t("task.start")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="rounded-md">
            <CardHeader>
              <CardTitle>{t("task.nextTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                <li>{t("task.nextStep1")}</li>
                <li>{t("task.nextStep2")}</li>
                <li>{t("task.nextStep3")}</li>
              </ol>
            </CardContent>
          </Card>
          <Card className="rounded-md">
            <CardHeader>
              <CardTitle>{t("task.limitsTitle")}</CardTitle>
              <CardDescription>{t("task.limitsBody")}</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  )
}
