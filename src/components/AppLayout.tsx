import { NavLink, Outlet } from "react-router"
import { useTranslation } from "react-i18next"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import { cn } from "cn"

// Renders the site header and the current page
export default function AppLayout() {
  const { t } = useTranslation()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "rounded-md px-2 py-1 text-sm text-muted-foreground hover:text-foreground",
      isActive && "bg-muted text-foreground",
    )

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <NavLink to="/" className="font-heading text-base font-medium">
            {t("app.name")}
          </NavLink>
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex flex-wrap gap-1">
              <NavLink to="/" end className={linkClass}>
                {t("nav.home")}
              </NavLink>
              <NavLink to="/tasks" className={linkClass}>
                {t("nav.task")}
              </NavLink>
              <NavLink to="/reports" className={linkClass}>
                {t("nav.reports")}
              </NavLink>
            </nav>
            <LanguageSwitcher />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
