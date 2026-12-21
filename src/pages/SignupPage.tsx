import { useState, type FormEvent } from "react"
import { Link } from "react-router"
import { useTranslation } from "react-i18next"
import { signup } from "@/api/client"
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

// Shows a sign-up form that always fails in this demo
export default function SignupPage() {
  const { t } = useTranslation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Validates the form fields, then shows that account creation is unavailable
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (!email.trim() || !password || !confirmPassword) {
      setError(t("auth.needSignupFields"))
      return
    }
    if (password !== confirmPassword) {
      setError(t("auth.passwordMismatch"))
      return
    }

    setSubmitting(true)
    try {
      await signup({ email: email.trim(), password })
      setError(t("auth.signupError"))
    } catch {
      setError(t("auth.signupError"))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {t("auth.signupEyebrow")}
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{t("auth.signupTitle")}</h1>
        <p className="text-muted-foreground">{t("auth.signupIntro")}</p>
      </div>

      <Card className="rounded-md">
        <CardHeader>
          <CardTitle>{t("auth.signupTitle")}</CardTitle>
          <CardDescription>{t("auth.signupCardBody")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={onSubmit}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="signup-email">{t("auth.emailLabel")}</Label>
              <Input
                id="signup-email"
                className="h-10 bg-card"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="signup-password">{t("auth.passwordLabel")}</Label>
              <Input
                id="signup-password"
                className="h-10 bg-card"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="signup-confirm">{t("auth.confirmPasswordLabel")}</Label>
              <Input
                id="signup-confirm"
                className="h-10 bg-card"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" size="lg" className="h-10 px-4" disabled={submitting}>
              {submitting ? t("auth.signingUp") : t("auth.signupSubmit")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" className="underline-offset-4 hover:underline">
          {t("auth.loginLink")}
        </Link>
      </p>
    </div>
  )
}
