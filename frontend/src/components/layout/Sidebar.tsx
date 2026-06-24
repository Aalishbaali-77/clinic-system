import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, LayoutGroup, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, CalendarDays, UserRound, Stethoscope,
  ClipboardList, Settings, ChevronLeft, ChevronRight,
  Activity, Users, FileText,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const patientNav: NavItem[] = [
  { label: 'Dashboard',        href: '/patient/dashboard',    icon: LayoutDashboard },
  { label: 'Book Appointment', href: '/patient/book',         icon: CalendarDays },
  { label: 'My Appointments',  href: '/patient/appointments', icon: ClipboardList },
  { label: 'Profile',          href: '/patient/profile',      icon: UserRound },
]

const doctorNav: NavItem[] = [
  { label: 'Dashboard',    href: '/doctor/dashboard',    icon: LayoutDashboard },
  { label: 'Appointments', href: '/doctor/appointments', icon: CalendarDays },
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
  if (role === 'Doctor') return { name: 'Doctor Portal', color: 'text-violet-400' }
  if (role === 'Admin')  return { name: 'Admin Panel',   color: 'text-amber-400' }
  return { name: 'Patient Portal', color: 'text-indigo-300' }
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { getRole } = useAuth()
  const role = getRole()
  const nav = navByRole(role)
  const { name: portalName, color: portalColor } = roleLabel(role)
  const location = useLocation()

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      className="relative flex flex-col h-screen shrink-0 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #0d0b2d 0%, #110d3a 100%)' }}
    >
      {/* Subtle top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-24 bg-indigo-600 opacity-20 blur-3xl pointer-events-none" />

      {/* Logo / Brand */}
      <div className="flex items-center h-16 px-4 border-b border-white/5 shrink-0 relative z-10">
        <motion.div
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center justify-center w-8 h-8 rounded-lg shrink-0"
          style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', boxShadow: '0 4px 15px rgba(99,102,241,0.4)' }}
        >
          <Activity className="w-4 h-4 text-white" />
        </motion.div>

        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="ml-3 flex flex-col leading-tight min-w-0"
            >
              <span className="text-white font-bold text-sm truncate">ClinicOS</span>
              <span className={cn('text-xs font-medium truncate', portalColor)}>{portalName}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <LayoutGroup>
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5 relative z-10">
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
                  'relative flex items-center rounded-xl cursor-pointer group',
                  collapsed ? 'justify-center h-10 w-10 mx-auto' : 'gap-3 px-3 py-2.5',
                  !isActive && 'text-[var(--color-sidebar-text)] hover:text-white'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-pill"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', boxShadow: '0 4px 20px rgba(79,70,229,0.4)' }}
                    transition={{ type: 'spring', bounce: 0.18, duration: 0.5 }}
                  />
                )}
                {!isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-xl bg-white/0 group-hover:bg-white/5 transition-colors duration-150"
                  />
                )}
                <Icon className={cn('w-4 h-4 shrink-0 relative z-10', isActive ? 'text-white' : '')} aria-hidden="true" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className={cn('text-sm font-medium truncate relative z-10', isActive ? 'text-white' : '')}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            )
          })}
        </nav>
      </LayoutGroup>

      {/* Collapse toggle */}
      <motion.button
        onClick={() => setCollapsed(c => !c)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="absolute -right-3 top-20 z-20 flex items-center justify-center w-6 h-6 rounded-full bg-indigo-900 border border-indigo-700 text-indigo-300 hover:text-white cursor-pointer"
      >
        {collapsed
          ? <ChevronRight className="w-3 h-3" />
          : <ChevronLeft  className="w-3 h-3" />
        }
      </motion.button>
    </motion.aside>
  )
}
