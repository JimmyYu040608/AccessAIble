import { Link, useLocation } from "react-router"
import { useTranslation } from "react-i18next"
import { useAuth } from "@/auth/useAuth"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "cn"

// Shows Login, or the signed-in email with a log-out action
export default function AccountMenu() {
  const { t } = useTranslation()
  const { session, logout } = useAuth()
  const location = useLocation()

  if (!session) {
    return (
      <Link
        to="/login"
        state={{ from: location.pathname }}
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground",
        )}
      >
        {t("nav.login")}
      </Link>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="max-w-48 truncate text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground"
            aria-label={t("nav.account")}
          />
        }
      >
        {session.email}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-40">
        <DropdownMenuItem
          onClick={() => {
            void logout()
          }}
        >
          {t("nav.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
