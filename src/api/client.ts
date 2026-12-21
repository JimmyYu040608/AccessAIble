import { readAuthSession } from "@/auth/storage"
import type {
  CreateTaskInput,
  CreateTaskResponse,
  CurrentUser,
  LoginInput,
  LoginResponse,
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

// Adds the saved demo token to a request when this browser has one
function withAuthHeaders(init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers)
  const token = readAuthSession()?.token
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`)
  }
  return { ...init, headers }
}

// Sends a request to the API and maps network failure to ApiError
async function request(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_BASE_URL}${path}`, withAuthHeaders(init))
  } catch {
    throw new ApiError("Network request failed", 0)
  }
}

// Signs in with the demo account and returns the token
export async function login(input: LoginInput): Promise<LoginResponse> {
  const response = await request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  return readJson<LoginResponse>(response)
}

// Submits the sign-up form. The demo API always rejects this call
export async function signup(input: LoginInput): Promise<void> {
  const response = await request("/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    throw new ApiError(response.statusText || "Request failed", response.status)
  }
}

// Loads the signed-in demo account for the saved token
export async function getCurrentUser(): Promise<CurrentUser> {
  const response = await request("/auth/me")
  return readJson<CurrentUser>(response)
}

// Tells the API the demo session ended
export async function logout(): Promise<void> {
  const response = await request("/auth/logout", { method: "POST" })
  if (!response.ok) {
    throw new ApiError(response.statusText || "Request failed", response.status)
  }
}

// Creates a task and returns the task id from the draft API
export async function createTask(input: CreateTaskInput): Promise<CreateTaskResponse> {
  const body = new FormData()
  body.append("url", input.url)
  body.append("fields", JSON.stringify(input.fields))
  body.append("customWorkflow", input.customWorkflow)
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
