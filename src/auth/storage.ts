export type AuthSession = {
  token: string
  email: string
}

const AUTH_KEY = "accessaible.auth"

// Reads the saved demo login session from this browser
export function readAuthSession(): AuthSession | null {
  const raw = localStorage.getItem(AUTH_KEY)
  if (!raw) {
    return null
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("token" in parsed) ||
      !("email" in parsed) ||
      typeof parsed.token !== "string" ||
      typeof parsed.email !== "string" ||
      parsed.token === "" ||
      parsed.email === ""
    ) {
      return null
    }
    return { token: parsed.token, email: parsed.email }
  } catch {
    return null
  }
}

// Saves the demo login session in this browser
export function saveAuthSession(session: AuthSession): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify(session))
}

// Drops the saved demo login session from this browser
export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_KEY)
}
