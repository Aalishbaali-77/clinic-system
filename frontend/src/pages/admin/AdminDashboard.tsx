import { useEffect, useState } from 'react'
import { Stethoscope, Users, CalendarDays, CheckCircle2, XCircle, Clock, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { staggerContainer, fadeUp } from '@/lib/motion'
import api from '@/services/api'
import type { AppointmentStats, PatientStats, DoctorStats } from '@/types'

interface StatsState {
  appointments: AppointmentStats | null
  patients: PatientStats | null
  doctors: DoctorStats | null
}

export function AdminDashboard() {
  const [stats, setStats] = useState<StatsState>({ appointments: null, patients: null, doctors: null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get<AppointmentStats>('/api/admin/reports/appointments'),
      api.get<PatientStats>('/api/admin/reports/patients'),
      api.get<DoctorStats>('/api/admin/reports/doctors'),
    ])
      .then(([a, p, d]) => setStats({ appointments: a.data, patients: p.data, doctors: d.data }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const completionRate = stats.appointments
    ? Math.round((stats.appointments.completed / (stats.appointments.totalAppointments || 1)) * 100)
    : 0

  const topCards = [
    { label: 'Total Doctors',      numVal: stats.doctors?.totalDoctors,            sub: `${stats.doctors?.activeDoctors ?? '—'} active`,    grad: 'from-indigo-500 to-violet-500', icon: Stethoscope, href: '/admin/doctors' },
    { label: 'Total Patients',     numVal: stats.patients?.totalPatients,           sub: `+${stats.patients?.newThisMonth ?? '—'} this month`, grad: 'from-blue-500 to-cyan-500',    icon: Users,       href: '/admin/patients' },
    { label: 'Total Appointments', numVal: stats.appointments?.totalAppointments,   sub: `${stats.appointments?.scheduled ?? '—'} scheduled`,  grad: 'from-violet-500 to-purple-500', icon: CalendarDays, href: '/admin/reports' },
    { label: 'Completion Rate',    numVal: loading ? undefined : completionRate,    sub: `${stats.appointments?.completed ?? '—'} completed`,  grad: 'from-emerald-500 to-teal-500', icon: TrendingUp,   href: '/admin/reports', suffix: '%' },
  ]

  const apptBreakdown = [
    { label: 'Scheduled', val: stats.appointments?.scheduled ?? 0, icon: Clock,        bg: 'bg-indigo-500' },
    { label: 'Completed', val: stats.appointments?.completed ?? 0, icon: CheckCircle2, bg: 'bg-emerald-500' },
    { label: 'Cancelled', val: stats.appointments?.cancelled ?? 0, icon: XCircle,      bg: 'bg-red-500' },
    { label: 'No Show',   val: stats.appointments?.noShow ?? 0,    icon: Users,        bg: 'bg-amber-500' },
  ]

  const total = stats.appointments?.totalAppointments || 1

  return (
    <PageContainer>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Admin Dashboard
            </span>
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">Clinic overview and key metrics</p>
        </div>
        <Button asChild variant="outline">
          <Link to="/admin/reports">View reports</Link>
        </Button>
      </motion.div>

      {/* KPI cards */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {topCards.map(({ label, numVal, sub, grad, icon: Icon, href, suffix }) => (
          <motion.div
            key={label}
            variants={fadeUp}
            whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
          >
            <Link to={href} className="block h-full">
              <Card className="h-full hover:shadow-lg hover:shadow-indigo-500/10 transition-shadow">
                <CardContent className="p-6">
                  <div className={`flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br ${grad} shadow-lg mb-4`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  {loading || numVal === undefined
                    ? <Skeleton className="h-9 w-16 mb-1" />
                    : <p className="text-3xl font-bold text-[var(--color-text)]">
                        <AnimatedNumber value={numVal} suffix={suffix} />
                      </p>
                  }
                  <p className="text-sm font-semibold text-[var(--color-text)] mt-0.5">{label}</p>
                  {loading
                    ? <Skeleton className="h-3 w-24 mt-1.5" />
                    : <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{sub}</p>
                  }
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.28 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Appointment Breakdown</CardTitle>
              <CardDescription>Status distribution across all appointments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {apptBreakdown.map(({ label, val, icon: Icon, bg }) => {
                const pct = Math.round((val / total) * 100)
                return (
                  <div key={label} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center`}>
                          <Icon className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-sm font-medium text-[var(--color-text)]">{label}</span>
                      </div>
                      {loading
                        ? <Skeleton className="h-4 w-12" />
                        : <span className="text-sm font-semibold text-[var(--color-text)]">
                            {val} <span className="text-[var(--color-text-muted)] font-normal">({pct}%)</span>
                          </span>
                      }
                    </div>
                    <div className="h-2 rounded-full bg-[var(--color-gray-100)] overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${bg}`}
                        initial={{ width: 0 }}
                        animate={{ width: loading ? '0%' : `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common administrative tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: 'Manage Doctors',  desc: 'Add, edit, or deactivate doctors',      href: '/admin/doctors',  icon: Stethoscope },
                { label: 'View Patients',   desc: 'Browse patient records',                 href: '/admin/patients', icon: Users },
                { label: 'Reports',         desc: 'Detailed analytics and statistics',      href: '/admin/reports',  icon: TrendingUp },
                { label: 'Clinic Settings', desc: 'Update clinic info and business hours',  href: '/admin/settings', icon: CalendarDays },
              ].map(({ label, desc, href, icon: Icon }, idx) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + idx * 0.07 }}
                  whileHover={{ x: 4, transition: { duration: 0.15 } }}
                >
                  <Link
                    to={href}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[var(--color-border)] hover:border-indigo-200 hover:bg-indigo-50/50 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--color-text)] group-hover:text-indigo-700 transition-colors">{label}</p>
                      <p className="text-xs text-[var(--color-text-muted)] truncate">{desc}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </PageContainer>
  )
}
