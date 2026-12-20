export type ReportLanguage = "en" | "zh-Hant"

export type RunState = "queued" | "running" | "finished"

export type RunRound = "predefined" | "expected_user_flow" | "optional" | "freestyle"

// Device type that a run to be performed on
export type RunViewport =
  | "desktop-chromium"
  | "desktop-webkit"
  | "phone-chromium"
  | "phone-webkit"

// A field that is filled in by the user
export type RunField = {
  name: string
  value: string
}

// The input parameters for creating a run
export type CreateRunInput = {
  url: string
  expectedUserFlow: string
  fields: RunField[]
  optionalWorkflow: string
  reportLanguage: ReportLanguage
  warningAcknowledged: boolean
}

// The response from creating a run
export type CreateRunResponse = {
  taskId: string
}

// The status of a run
export type RunStatus = {
  state: RunState
  runsAhead: number
  round: string
  viewport: string
  statusLine: string
}

// The report object that is returned from a run
export type ReportObject = {
  images?: unknown
  [key: string]: unknown
}
