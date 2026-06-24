import { useEffect, useState } from 'react'
import { Stethoscope, Users, CalendarDays, CheckCircle2, XCircle, Clock, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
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

  const topCards = [
    {
      label: 'Total Doctors',
      value: stats.doctors?.totalDoctors,
      sub: `${stats.doctors?.activeDoctors ?? '—'} active`,
      icon: Stethoscope,
      color: 'text-[var(--color-primary)]',
      bg: 'bg-[var(--color-primary-50)]',
      href: '/admin/doctors',
    },
    {
      label: 'Total Patients',
      value: stats.patients?.totalPatients,
      sub: `+${stats.patients?.newThisMonth ?? '—'} this month`,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      href: '/admin/patients',
    },
    {
      label: 'Total Appointments',
      value: stats.appointments?.totalAppointments,
      sub: `${stats.appointments?.scheduled ?? '—'} scheduled`,
      icon: CalendarDays,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      href: '/admin/reports',
    },
    {
      label: 'Completion Rate',
      value: stats.appointments
        ? `${Math.round((stats.appointments.completed / (stats.appointments.totalAppointments || 1)) * 100)}%`
        : undefined,
      sub: `${stats.appointments?.completed ?? '—'} completed`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      href: '/admin/reports',
    },
  ]

  const apptBreakdown = [
    { label: 'Scheduled', value: stats.appointments?.scheduled,  icon: Clock,        color: 'text-[var(--color-primary)]', bg: 'bg-[var(--color-primary-50)]' },
    { label: 'Completed', value: stats.appointments?.completed,  icon: CheckCircle2, color: 'text-emerald-600',            bg: 'bg-emerald-50' },
    { label: 'Cancelled', value: stats.appointments?.cancelled,  icon: XCircle,      color: 'text-red-600',                bg: 'bg-red-50' },
    { label: 'No Show',   value: stats.appointments?.noShow,     icon: Users,        color: 'text-amber-600',              bg: 'bg-amber-50' },
  ]

  return (
    <PageContainer>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">Admin Dashboard</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">Clinic overview and key metrics</p>
        </div>
        <Button asChild variant="outline">
          <Link to="/admin/reports">View reports</Link>
        </Button>
      </div>

      {/* Top-level KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topCards.map(({ label, value, sub, icon: Icon, color, bg, href }) => (
          <Link key={label} to={href} className="block group">
            <Card className="group-hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${bg}`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                </div>
                {loading || value === undefined
                  ? <Skeleton className="h-8 w-16 mb-1" />
                  : <p className="text-3xl font-bold text-[var(--color-text)]">{value}</p>
                }
                <p className="text-sm font-medium text-[var(--color-text)] mt-0.5">{label}</p>
                {loading
                  ? <Skeleton className="h-3 w-24 mt-1" />
                  : <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{sub}</p>
                }
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Appointment breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Appointment Breakdown</CardTitle>
            <CardDescription>Status distribution across all appointments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {apptBreakdown.map(({ label, value, icon: Icon, color, bg }) => {
              const total = stats.appointments?.totalAppointments || 1
              const pct = value !== undefined ? Math.round((value / total) * 100) : 0
              return (
                <div key={label} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center`}>
                        <Icon className={`w-3.5 h-3.5 ${color}`} />
                      </div>
                      <span className="text-sm font-medium text-[var(--color-text)]">{label}</span>
                    </div>
                    {loading
                      ? <Skeleton className="h-4 w-12" />
                      : <span className="text-sm font-semibold text-[var(--color-text)]">{value ?? 0} <span className="text-[var(--color-text-muted)] font-normal">({pct}%)</span></span>
                    }
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--color-gray-100)] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${color.replace('text-', 'bg-')}`}
                      style={{ width: loading ? '0%' : `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Manage Doctors',   desc: 'Add, edit, or deactivate doctors',       href: '/admin/doctors',   icon: Stethoscope },
              { label: 'View Patients',    desc: 'Browse patient records',                  href: '/admin/patients',  icon: Users },
              { label: 'Reports',          desc: 'Detailed analytics and statistics',       href: '/admin/reports',   icon: TrendingUp },
              { label: 'Clinic Settings',  desc: 'Update clinic info and business hours',   href: '/admin/settings',  icon: CalendarDays },
            ].map(({ label, desc, href, icon: Icon }) => (
              <Link
                key={label}
                to={href}
                className="flex items-center gap-3 p-3 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-gray-50)] hover:border-[var(--color-primary)] transition-all group"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--color-primary-50)] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[var(--color-primary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-text)] group-hover:text-[var(--color-primary)] transition-colors">{label}</p>
                  <p className="text-xs text-[var(--color-text-muted)] truncate">{desc}</p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  )
}
