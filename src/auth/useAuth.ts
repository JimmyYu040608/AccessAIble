import { useContext } from "react"
import { AuthContext } from "@/auth/context"

// Reads the demo login session from the nearest auth provider
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return value
}
