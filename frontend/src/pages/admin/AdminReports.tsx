import { useEffect, useState } from 'react'
import { CalendarDays, Users, Stethoscope, CheckCircle2, XCircle, Clock, TrendingUp, UserX } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/services/api'
import type { AppointmentStats, PatientStats, DoctorStats } from '@/types'

function StatCard({
  label, value, icon: Icon, color, bg, loading,
}: {
  label: string
  value: number | string | undefined
  icon: React.ElementType
  color: string
  bg: string
  loading: boolean
}) {
  return (
    <Card>
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`flex items-center justify-center w-11 h-11 rounded-xl ${bg}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <div>
          {loading || value === undefined
            ? <Skeleton className="h-7 w-14 mb-1" />
            : <p className="text-2xl font-bold text-[var(--color-text)]">{value}</p>
          }
          <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function ProgressBar({ value, total, color }: { value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-[var(--color-text-muted)]">
        <span>{pct}%</span>
        <span>{value} / {total}</span>
      </div>
      <div className="h-2 rounded-full bg-[var(--color-gray-100)] overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function AdminReports() {
  const [apptStats, setApptStats]         = useState<AppointmentStats | null>(null)
  const [patientStats, setPatientStats]   = useState<PatientStats | null>(null)
  const [doctorStats, setDoctorStats]     = useState<DoctorStats | null>(null)
  const [loading, setLoading]             = useState(true)

  useEffect(() => {
    Promise.all([
      api.get<AppointmentStats>('/api/admin/reports/appointments'),
      api.get<PatientStats>('/api/admin/reports/patients'),
      api.get<DoctorStats>('/api/admin/reports/doctors'),
    ])
      .then(([a, p, d]) => {
        setApptStats(a.data)
        setPatientStats(p.data)
        setDoctorStats(d.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const total = apptStats?.totalAppointments ?? 0
  const completionRate = total > 0 && apptStats
    ? Math.round((apptStats.completed / total) * 100)
    : 0

  return (
    <PageContainer>
      <div>
        <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">Reports & Analytics</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-0.5">Clinic-wide statistics and performance metrics</p>
      </div>

      {/* Overview KPIs */}
      <div>
        <h3 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-3">Overview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Appointments" value={apptStats?.totalAppointments} icon={CalendarDays} color="text-[var(--color-primary)]" bg="bg-[var(--color-primary-50)]" loading={loading} />
          <StatCard label="Total Patients"     value={patientStats?.totalPatients}  icon={Users}        color="text-blue-600"                bg="bg-blue-50"                   loading={loading} />
          <StatCard label="Total Doctors"      value={doctorStats?.totalDoctors}    icon={Stethoscope}  color="text-violet-600"              bg="bg-violet-50"                 loading={loading} />
          <StatCard label="Completion Rate"    value={loading ? undefined : `${completionRate}%`} icon={TrendingUp} color="text-emerald-600" bg="bg-emerald-50"              loading={loading} />
        </div>
      </div>

      {/* Appointment breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Appointment Status</CardTitle>
            <CardDescription>Breakdown of all {total} appointments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {[
              { label: 'Completed', value: apptStats?.completed ?? 0, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', bar: 'bg-emerald-500' },
              { label: 'Scheduled', value: apptStats?.scheduled ?? 0, icon: Clock,        color: 'text-[var(--color-primary)]', bg: 'bg-[var(--color-primary-50)]', bar: 'bg-indigo-500' },
              { label: 'Cancelled', value: apptStats?.cancelled ?? 0, icon: XCircle,      color: 'text-red-600',    bg: 'bg-red-50',     bar: 'bg-red-500' },
              { label: 'No Show',   value: apptStats?.noShow ?? 0,    icon: UserX,        color: 'text-amber-600',  bg: 'bg-amber-50',   bar: 'bg-amber-500' },
            ].map(({ label, value, icon: Icon, color, bg, bar }) => (
              <div key={label} className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center`}>
                    <Icon className={`w-3.5 h-3.5 ${color}`} />
                  </div>
                  <span className="text-sm font-medium text-[var(--color-text)]">{label}</span>
                  <span className="ml-auto text-sm font-semibold text-[var(--color-text)]">{loading ? '—' : value}</span>
                </div>
                {!loading && <ProgressBar value={value} total={total} color={bar} />}
                {loading && <Skeleton className="h-2 rounded-full w-full" />}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {/* Patient stats */}
          <Card>
            <CardHeader>
              <CardTitle>Patient Statistics</CardTitle>
              <CardDescription>Patient registration and growth</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[var(--color-gray-50)] border border-[var(--color-border)]">
                <p className="text-xs text-[var(--color-text-muted)] mb-1">Total Patients</p>
                {loading
                  ? <Skeleton className="h-8 w-12" />
                  : <p className="text-3xl font-bold text-[var(--color-text)]">{patientStats?.totalPatients ?? 0}</p>
                }
              </div>
              <div className="p-4 rounded-xl bg-[var(--color-gray-50)] border border-[var(--color-border)]">
                <p className="text-xs text-[var(--color-text-muted)] mb-1">New This Month</p>
                {loading
                  ? <Skeleton className="h-8 w-12" />
                  : <p className="text-3xl font-bold text-emerald-600">+{patientStats?.newThisMonth ?? 0}</p>
                }
              </div>
            </CardContent>
          </Card>

          {/* Doctor stats */}
          <Card>
            <CardHeader>
              <CardTitle>Doctor Statistics</CardTitle>
              <CardDescription>Medical staff overview</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[var(--color-gray-50)] border border-[var(--color-border)]">
                <p className="text-xs text-[var(--color-text-muted)] mb-1">Total Doctors</p>
                {loading
                  ? <Skeleton className="h-8 w-12" />
                  : <p className="text-3xl font-bold text-[var(--color-text)]">{doctorStats?.totalDoctors ?? 0}</p>
                }
              </div>
              <div className="p-4 rounded-xl bg-[var(--color-gray-50)] border border-[var(--color-border)]">
                <p className="text-xs text-[var(--color-text-muted)] mb-1">Active Doctors</p>
                {loading
                  ? <Skeleton className="h-8 w-12" />
                  : <p className="text-3xl font-bold text-[var(--color-primary)]">{doctorStats?.activeDoctors ?? 0}</p>
                }
              </div>
            </CardContent>
          </Card>

          {/* Appointments per doctor stat */}
          {!loading && doctorStats && apptStats && doctorStats.activeDoctors > 0 && (
            <Card>
              <CardContent className="p-6">
                <p className="text-xs text-[var(--color-text-muted)] mb-1">Avg. Appointments / Doctor</p>
                <p className="text-3xl font-bold text-[var(--color-text)]">
                  {(apptStats.totalAppointments / doctorStats.activeDoctors).toFixed(1)}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">across {doctorStats.activeDoctors} active doctors</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageContainer>
  )
}
