import { Link } from "react-router"
import { useTranslation } from "react-i18next"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { cn } from "cn"

const PROCEED_STEPS = [
  { title: "landing.proceedsStep1Title", body: "landing.proceedsStep1Body" },
  { title: "landing.proceedsStep2Title", body: "landing.proceedsStep2Body" },
  { title: "landing.proceedsStep3Title", body: "landing.proceedsStep3Body" },
  { title: "landing.proceedsStep4Title", body: "landing.proceedsStep4Body" },
] as const

const PROVIDE_ITEMS = [
  "landing.providesItemUrl",
  "landing.providesItemFlow",
  "landing.providesItemFields",
  "landing.providesItemOptional",
  "landing.providesItemLanguage",
] as const

// Shows the product explanation and the ways into a review or the report list
export default function LandingPage() {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.9fr)] lg:items-start">
        <div className="flex flex-col gap-5">
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            {t("landing.eyebrow")}
          </p>
          <h1 className="font-heading max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
            {t("landing.title")}
          </h1>
          <p className="max-w-xl text-muted-foreground">{t("landing.intro")}</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/tasks" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}>
              {t("landing.start")}
            </Link>
            <Link
              to="/reports"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 px-4")}
            >
              {t("landing.reports")}
            </Link>
          </div>
        </div>

        <Card className="rounded-md bg-header py-5 text-header-foreground ring-0">
          <CardHeader>
            <CardTitle className="text-header-foreground">{t("landing.proceedsTitle")}</CardTitle>
            <CardDescription className="sr-only">{t("landing.proceedsBody")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-4">
              {PROCEED_STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-sm border border-header-foreground/40 text-xs">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="font-medium">{t(step.title)}</p>
                    <p className="text-sm text-header-foreground/75">{t(step.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-md">
          <CardHeader>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              {t("landing.checksEyebrow")}
            </p>
            <CardTitle className="text-lg">{t("landing.checksTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>{t("landing.checksBody")}</CardDescription>
          </CardContent>
        </Card>

        <Card className="rounded-md">
          <CardHeader>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              {t("landing.providesEyebrow")}
            </p>
            <CardTitle className="text-lg">{t("landing.providesTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <CardDescription className="sr-only">{t("landing.providesBody")}</CardDescription>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {PROVIDE_ITEMS.map((item) => (
                <li key={item}>{t(item)}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="rounded-md">
          <CardHeader>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              {t("landing.audienceEyebrow")}
            </p>
            <CardTitle className="text-lg">{t("landing.audienceTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>{t("landing.audienceBody")}</CardDescription>
          </CardContent>
        </Card>
      </div>

      <Alert className="rounded-md border-warning-border border-l-4 bg-warning px-4 py-4 text-warning-foreground">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <AlertTitle className="text-warning-foreground">{t("landing.warningTitle")}</AlertTitle>
            <AlertDescription className="text-warning-foreground/80">
              {t("landing.warningBody")}
            </AlertDescription>
          </div>
          <Link to="/tasks" className={cn(buttonVariants({ size: "lg" }), "h-10 shrink-0 px-4")}>
            {t("landing.start")}
          </Link>
        </div>
      </Alert>
    </div>
  )
}
