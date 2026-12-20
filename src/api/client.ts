import type {
  CreateTaskInput,
  CreateTaskResponse,
  ReportObject,
  Task,
} from "./types"

export const API_BASE_URL = "http://127.0.0.1:8000"

// Carries an HTTP status so pages can tell a missing task from a failed request
export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

// Builds the draft path for one report image
export function reportImageUrl(taskId: string, imageId: string): string {
  return `${API_BASE_URL}/tasks/${encodeURIComponent(taskId)}/report/images/${encodeURIComponent(imageId)}`
}

// Reads JSON from a response and turns a failed status into ApiError
async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new ApiError(response.statusText || "Request failed", response.status)
  }
  return (await response.json()) as T
}

// Sends a request to the API and maps network failure to ApiError
async function request(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_BASE_URL}${path}`, init)
  } catch {
    throw new ApiError("Network request failed", 0)
  }
}

// Creates a task and returns the task id from the draft API
export async function createTask(input: CreateTaskInput): Promise<CreateTaskResponse> {
  const body = new FormData()
  body.append("url", input.url)
  body.append("expectedUserFlow", input.expectedUserFlow)
  body.append("fields", JSON.stringify(input.fields))
  body.append("optionalWorkflow", input.optionalWorkflow)
  body.append("reportLanguage", input.reportLanguage)
  body.append("warningAcknowledged", input.warningAcknowledged ? "true" : "false")

  const response = await request("/tasks", { method: "POST", body })
  const payload = await readJson<CreateTaskResponse>(response)
  if (!payload.taskId) {
    throw new ApiError("Create task response missing taskId", response.status)
  }
  return payload
}

// Loads the stored task, including status, for one task id
export async function getTask(taskId: string): Promise<Task> {
  const response = await request(`/tasks/${encodeURIComponent(taskId)}`)
  return readJson<Task>(response)
}

// Asks the API to delete one task
export async function cancelTask(taskId: string): Promise<void> {
  const response = await request(`/tasks/${encodeURIComponent(taskId)}`, {
    method: "DELETE",
  })
  if (!response.ok) {
    throw new ApiError(response.statusText || "Request failed", response.status)
  }
}

// Loads the stored report object for one task
export async function getReport(taskId: string): Promise<ReportObject> {
  const response = await request(`/tasks/${encodeURIComponent(taskId)}/report`)
  return readJson<ReportObject>(response)
}
