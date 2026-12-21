import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useTranslation } from "react-i18next"
import { useAuth } from "@/auth/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// Reads a return path from router state when login was opened from another page
function returnPath(state: unknown): string {
  if (
    typeof state === "object" &&
    state !== null &&
    "from" in state &&
    typeof state.from === "string" &&
    state.from.startsWith("/")
  ) {
    return state.from
  }
  return "/tasks"
}

// Collects the demo email and password and starts a session
export default function LoginPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Submits the demo login form
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (!email.trim() || !password) {
      setError(t("auth.needLoginFields"))
      return
    }

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate(returnPath(location.state), { replace: true })
    } catch {
      setError(t("auth.loginError"))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {t("auth.loginEyebrow")}
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{t("auth.loginTitle")}</h1>
        <p className="text-muted-foreground">{t("auth.loginIntro")}</p>
      </div>

      <Card className="rounded-md">
        <CardHeader>
          <CardTitle>{t("auth.loginTitle")}</CardTitle>
          <CardDescription>{t("auth.demoHint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={onSubmit}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="login-email">{t("auth.emailLabel")}</Label>
              <Input
                id="login-email"
                className="h-10 bg-card"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="login-password">{t("auth.passwordLabel")}</Label>
              <Input
                id="login-password"
                className="h-10 bg-card"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" size="lg" className="h-10 px-4" disabled={submitting}>
              {submitting ? t("auth.loggingIn") : t("auth.loginSubmit")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        {t("auth.noAccount")}{" "}
        <Link to="/signup" className="underline-offset-4 hover:underline">
          {t("auth.signupLink")}
        </Link>
      </p>
    </div>
  )
}
