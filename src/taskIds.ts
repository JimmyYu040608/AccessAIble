const TASK_IDS_KEY = "accessaible.taskIds"

// Reads the task ids this browser has stored
export function readTaskIds(): string[] {
  const raw = localStorage.getItem(TASK_IDS_KEY)
  if (!raw) {
    return []
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    return parsed.filter((value): value is string => typeof value === "string")
  } catch {
    return []
  }
}

// Writes the full task-id list back to local storage
function writeTaskIds(taskIds: string[]): void {
  localStorage.setItem(TASK_IDS_KEY, JSON.stringify(taskIds))
}

// Appends a task id when this browser has not stored it yet
export function appendTaskId(taskId: string): void {
  const taskIds = readTaskIds()
  if (taskIds.includes(taskId)) {
    return
  }
  writeTaskIds([...taskIds, taskId])
}

// Drops a task id after this browser cancels that task
export function removeTaskId(taskId: string): void {
  writeTaskIds(readTaskIds().filter((id) => id !== taskId))
}
