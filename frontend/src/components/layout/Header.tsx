import { LogOut, Bell } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

interface HeaderProps {
  title?: string
}

function getInitials(email: string | null): string {
  if (!email) return 'U'
  return email.slice(0, 2).toUpperCase()
}

export function Header({ title }: HeaderProps) {
  const { logout, getUserEmail, getRole } = useAuth()
  const email = getUserEmail()
  const role = getRole()

  return (
    <header className="h-16 border-b border-[var(--color-border)] bg-white flex items-center px-6 gap-4 shrink-0">
      {title && (
        <h1 className="text-lg font-semibold text-[var(--color-text)] mr-auto truncate">
          {title}
        </h1>
      )}
      {!title && <div className="mr-auto" />}

      {/* Notification bell */}
      <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
        <Bell className="w-4 h-4" />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]" />
      </Button>

      {/* User chip */}
      <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--color-border)]">
        <Avatar className="w-8 h-8">
          <AvatarFallback>{getInitials(email)}</AvatarFallback>
        </Avatar>
        <div className="hidden sm:flex flex-col leading-tight min-w-0">
          <span className="text-sm font-medium text-[var(--color-text)] truncate max-w-36">
            {email ?? 'User'}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">{role ?? 'Guest'}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={logout}
          aria-label="Sign out"
          className="text-[var(--color-text-muted)] hover:text-[var(--color-danger)]"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  )
}
