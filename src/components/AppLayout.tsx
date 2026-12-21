import { NavLink, Outlet } from "react-router"
import { useTranslation } from "react-i18next"
import AccountMenu from "@/components/AccountMenu"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import { cn } from "cn"

// Renders the site header and the current page
export default function AppLayout() {
  const { t } = useTranslation()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "border-b-2 border-transparent px-1 py-1 text-sm text-header-foreground/75 hover:text-header-foreground",
      isActive && "border-header-foreground text-header-foreground",
    )

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="bg-header text-header-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2 font-heading text-base font-medium">
            <span
              aria-hidden="true"
              className="flex size-6 items-center justify-center rounded-sm border border-header-foreground/50 text-xs font-semibold"
            >
              A
            </span>
            {t("app.name")}
          </NavLink>
          <div className="flex flex-wrap items-center gap-3">
            <nav className="flex flex-wrap gap-4">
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
            <AccountMenu />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
