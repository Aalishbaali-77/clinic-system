import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  UserRound,
  Stethoscope,
  ClipboardList,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity,
  Users,
  FileText,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const patientNav: NavItem[] = [
  { label: 'Dashboard',     href: '/patient/dashboard',    icon: LayoutDashboard },
  { label: 'Book Appointment', href: '/patient/book',      icon: CalendarDays },
  { label: 'My Appointments',  href: '/patient/appointments', icon: ClipboardList },
  { label: 'Profile',       href: '/patient/profile',      icon: UserRound },
]

const doctorNav: NavItem[] = [
  { label: 'Dashboard',    href: '/doctor/dashboard',     icon: LayoutDashboard },
  { label: 'Appointments', href: '/doctor/appointments',  icon: CalendarDays },
]

const adminNav: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Doctors',   href: '/admin/doctors',   icon: Stethoscope },
  { label: 'Patients',  href: '/admin/patients',  icon: Users },
  { label: 'Reports',   href: '/admin/reports',   icon: FileText },
  { label: 'Settings',  href: '/admin/settings',  icon: Settings },
]

function navByRole(role: string | null): NavItem[] {
  if (role === 'Doctor') return doctorNav
  if (role === 'Admin')  return adminNav
  return patientNav
}

function roleLabel(role: string | null) {
  if (role === 'Doctor') return { name: 'Doctor Portal', color: 'text-cyan-400' }
  if (role === 'Admin')  return { name: 'Admin Panel',   color: 'text-amber-400' }
  return { name: 'Patient Portal', color: 'text-teal-400' }
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { getRole } = useAuth()
  const role = getRole()
  const nav = navByRole(role)
  const { name: portalName, color: portalColor } = roleLabel(role)
  const location = useLocation()

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen transition-[width] duration-300 ease-in-out shrink-0',
        'bg-[var(--color-sidebar-bg)]',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo / Brand */}
      <div className={cn(
        'flex items-center h-16 px-4 border-b border-white/5',
        collapsed ? 'justify-center' : 'gap-3'
      )}>
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--color-primary)] shrink-0">
          <Activity className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div className="flex flex-col leading-tight min-w-0">
            <span className="text-white font-semibold text-sm truncate">ClinicOS</span>
            <span className={cn('text-xs font-medium truncate', portalColor)}>{portalName}</span>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-0.5 px-2">
        {nav.map(({ label, href, icon: Icon }) => {
          const isActive =
            href === location.pathname ||
            (href !== '/' && location.pathname.startsWith(href))

          return (
            <NavLink
              key={href}
              to={href}
              title={collapsed ? label : undefined}
              className={cn(
                'flex items-center rounded-lg transition-colors cursor-pointer group',
                collapsed ? 'justify-center h-10 w-10 mx-auto' : 'gap-3 px-3 py-2.5',
                isActive
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              {!collapsed && (
                <span className="text-sm font-medium truncate">{label}</span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className={cn(
          'absolute -right-3 top-20 z-10',
          'flex items-center justify-center w-6 h-6 rounded-full',
          'bg-[var(--color-sidebar-bg)] border border-[var(--color-sidebar-hover)]',
          'text-[var(--color-sidebar-text)] hover:text-white cursor-pointer',
          'transition-colors'
        )}
      >
        {collapsed
          ? <ChevronRight className="w-3 h-3" />
          : <ChevronLeft  className="w-3 h-3" />
        }
      </button>
    </aside>
  )
}
