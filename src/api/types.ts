export type ReportLanguage = "en" | "zh-Hant"

export type TaskState = "queued" | "running" | "finished"

export type TaskAccess = "guest" | "account"

export type TaskRound = "predefined" | "custom_workflow" | "freestyle"

// Device type that a task is performed on
export type TaskViewport =
  | "desktop-chromium"
  | "desktop-webkit"
  | "phone-chromium"
  | "phone-webkit"

// A field that is filled in by the user
export type TaskField = {
  name: string
  value: string
}

// The input parameters for creating a task
export type CreateTaskInput = {
  url: string
  fields: TaskField[]
  customWorkflow: string
  reportLanguage: ReportLanguage
  warningAcknowledged: boolean
}

// The response from creating a task
export type CreateTaskResponse = {
  taskId: string
}

// The stored task, including the inputs and the current status
export type Task = {
  taskId: string
  url: string
  fields: TaskField[]
  customWorkflow: string
  reportLanguage: ReportLanguage
  warningAcknowledged: boolean
  access: TaskAccess
  state: TaskState
  tasksAhead: number
  round: string
  viewport: string
  statusLine: string
}

// The report object that is returned from a task
export type ReportObject = {
  images?: unknown
  [key: string]: unknown
}

// Credentials sent to the demo login route
export type LoginInput = {
  email: string
  password: string
}

// Token and email returned by a successful demo login
export type LoginResponse = {
  token: string
  email: string
}

// The signed-in demo account
export type CurrentUser = {
  email: string
}
