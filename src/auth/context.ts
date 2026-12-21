import { createContext } from "react"
import type { AuthSession } from "@/auth/storage"

export type AuthContextValue = {
  session: AuthSession | null
  ready: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
