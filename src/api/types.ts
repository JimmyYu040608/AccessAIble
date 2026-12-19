export type ReportLanguage = "en" | "zh-Hant"

export type RunState = "queued" | "running" | "finished"

export type RunRound = "predefined" | "happy_path" | "optional" | "freestyle"

export type RunViewport =
  | "desktop-chromium"
  | "desktop-webkit"
  | "phone-chromium"
  | "phone-webkit"

export type RunField = {
  name: string
  value: string
}

export type CreateRunInput = {
  url: string
  userSteps: string
  fields: RunField[]
  optionalWorkflow: string
  reportLanguage: ReportLanguage
  warningAcknowledged: boolean
}

export type CreateRunResponse = {
  taskId: string
}

export type RunStatus = {
  state: RunState
  runsAhead: number
  round: string
  viewport: string
  statusLine: string
}

export type ReportObject = {
  images?: unknown
  [key: string]: unknown
}
