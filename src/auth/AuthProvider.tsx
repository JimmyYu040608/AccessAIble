import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from "@/api/client"
import { AuthContext } from "@/auth/context"
import {
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
  type AuthSession,
} from "@/auth/storage"

// Holds the demo login session for the whole app
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readAuthSession())
  const [ready, setReady] = useState(() => readAuthSession() === null)

  useEffect(() => {
    const stored = readAuthSession()
    if (!stored) {
      setReady(true)
      return
    }

    const token = stored.token
    let stopped = false

    // Confirms the saved token with the API and drops it when it is no longer valid
    async function restoreSession() {
      try {
        const current = await getCurrentUser()
        if (stopped) {
          return
        }
        const next = { token, email: current.email }
        saveAuthSession(next)
        setSession(next)
      } catch {
        if (stopped) {
          return
        }
        clearAuthSession()
        setSession(null)
      } finally {
        if (!stopped) {
          setReady(true)
        }
      }
    }

    void restoreSession()

    return () => {
      stopped = true
    }
  }, [])

  // Signs in with the demo account and stores the returned token
  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest({ email, password })
    const next = { token: result.token, email: result.email }
    saveAuthSession(next)
    setSession(next)
  }, [])

  // Clears the local session and tells the API the demo session ended
  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // Local logout still proceeds when the API call fails
    }
    clearAuthSession()
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({ session, ready, login, logout }),
    [session, ready, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
