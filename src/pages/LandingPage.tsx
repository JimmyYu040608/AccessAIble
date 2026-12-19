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
import { cn } from "cn"

// Shows the product explanation and the ways into a review or the report list
export default function LandingPage() {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-2xl font-medium tracking-tight">
          {t("landing.title")}
        </h1>
        <p className="text-muted-foreground">{t("landing.intro")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("landing.checksTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>{t("landing.checksBody")}</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("landing.proceedsTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>{t("landing.proceedsBody")}</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("landing.providesTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>{t("landing.providesBody")}</CardDescription>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("landing.warningTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>{t("landing.warningBody")}</CardDescription>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link to="/tasks" className={cn(buttonVariants())}>
          {t("landing.start")}
        </Link>
        <Link to="/reports" className={cn(buttonVariants({ variant: "outline" }))}>
          {t("landing.reports")}
        </Link>
      </div>
    </div>
  )
}
