import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router"
import { useTranslation } from "react-i18next"
import { createRun } from "@/api/client"
import type { ReportLanguage, RunField } from "@/api/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { appendTaskId } from "@/taskIds"
import { isLocalOrPrivateUrl } from "@/privateAddress"

type FieldRow = RunField & { id: string }

// Builds an empty field row for the task form
function emptyField(id: string): FieldRow {
  return { id, name: "", value: "" }
}

// Collects the run inputs and starts a review
export default function TaskPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [url, setUrl] = useState("")
  const [userSteps, setUserSteps] = useState("")
  const [fields, setFields] = useState<FieldRow[]>([emptyField("field-1")])
  const [nextFieldNumber, setNextFieldNumber] = useState(2)
  const [optionalWorkflow, setOptionalWorkflow] = useState("")
  const [reportLanguage, setReportLanguage] = useState<ReportLanguage>("en")
  const [acknowledged, setAcknowledged] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const privateUrl = isLocalOrPrivateUrl(url)

  const canStart =
    acknowledged &&
    url.trim() !== "" &&
    userSteps.trim() !== "" &&
    !privateUrl &&
    !submitting

  // Adds another empty field row
  function addField() {
    setFields((current) => [...current, emptyField(`field-${nextFieldNumber}`)])
    setNextFieldNumber((current) => current + 1)
  }

  // Updates one property of a field row
  function updateField(id: string, key: keyof RunField, value: string) {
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

  // Submits the form when the warning is acknowledged and the URL is public
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (!url.trim()) {
      setError(t("task.needUrl"))
      return
    }
    if (!userSteps.trim()) {
      setError(t("task.needUserSteps"))
      return
    }
    if (privateUrl) {
      setError(t("task.urlPrivateBlocked"))
      return
    }
    if (!acknowledged) {
      setError(t("task.needAck"))
      return
    }

    setSubmitting(true)
    try {
      const created = await createRun({
        url: url.trim(),
        userSteps: userSteps.trim(),
        fields: fields
          .filter((field) => field.name.trim() || field.value.trim())
          .map((field) => ({
            name: field.name.trim(),
            value: field.value.trim(),
          })),
        optionalWorkflow: optionalWorkflow.trim(),
        reportLanguage,
        warningAcknowledged: acknowledged,
      })
      appendTaskId(created.taskId)
      navigate(`/tasks/${created.taskId}`)
    } catch {
      setError(t("task.createError"))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-medium tracking-tight">
          {t("task.title")}
        </h1>
        <p className="text-muted-foreground">{t("task.intro")}</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{t("task.urlLabel")}</span>
        <Input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder={t("task.urlPlaceholder")}
          autoComplete="url"
        />
        {privateUrl ? (
          <span className="text-sm text-destructive">{t("task.urlPrivateWarning")}</span>
        ) : null}
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{t("task.userStepsLabel")}</span>
        <span className="text-sm text-muted-foreground">{t("task.userStepsHint")}</span>
        <textarea
          className="min-h-28 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          value={userSteps}
          onChange={(event) => setUserSteps(event.target.value)}
        />
      </label>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium">{t("task.fieldsTitle")}</legend>
        <p className="text-sm text-muted-foreground">{t("task.fieldsHint")}</p>
        {fields.map((field) => (
          <div key={field.id} className="grid gap-2 rounded-lg border p-3 md:grid-cols-[1fr_1fr_auto]">
            <Input
              value={field.name}
              onChange={(event) => updateField(field.id, "name", event.target.value)}
              placeholder={t("task.fieldName")}
              aria-label={t("task.fieldName")}
            />
            <Input
              value={field.value}
              onChange={(event) => updateField(field.id, "value", event.target.value)}
              placeholder={t("task.fieldValue")}
              aria-label={t("task.fieldValue")}
            />
            <Button type="button" variant="outline" onClick={() => removeField(field.id)}>
              {t("task.removeField")}
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={addField}>
          {t("task.addField")}
        </Button>
      </fieldset>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{t("task.optionalTitle")}</span>
        <span className="text-sm text-muted-foreground">{t("task.optionalHint")}</span>
        <textarea
          className="min-h-24 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          value={optionalWorkflow}
          onChange={(event) => setOptionalWorkflow(event.target.value)}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{t("task.languageLabel")}</span>
        <select
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          value={reportLanguage}
          onChange={(event) => setReportLanguage(event.target.value as ReportLanguage)}
        >
          <option value="en">{t("task.languageEn")}</option>
          <option value="zh-Hant">{t("task.languageZh")}</option>
        </select>
      </label>

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={acknowledged}
          onChange={(event) => setAcknowledged(event.target.checked)}
        />
        <span>{t("task.ackLabel")}</span>
      </label>

      {privateUrl ? (
        <p className="text-sm text-destructive">{t("task.urlPrivateBlocked")}</p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <Button type="submit" disabled={!canStart}>
        {submitting ? t("task.starting") : t("task.start")}
      </Button>
    </form>
  )
}
