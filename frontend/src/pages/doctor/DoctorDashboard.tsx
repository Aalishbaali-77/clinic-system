import { useEffect, useState } from 'react'
import { CalendarDays, Users, CheckCircle2, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/services/api'
import type { Appointment } from '@/types'
import { useAuth } from '@/hooks/useAuth'

function statusBadge(status: string) {
  switch (status) {
    case 'Scheduled': return <Badge variant="default">Scheduled</Badge>
    case 'Completed': return <Badge variant="success">Completed</Badge>
    case 'Cancelled': return <Badge variant="destructive">Cancelled</Badge>
    case 'NoShow':    return <Badge variant="warning">No Show</Badge>
    default:          return <Badge variant="secondary">{status}</Badge>
  }
}

export function DoctorDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const { getUserEmail } = useAuth()
  const email = getUserEmail()

  useEffect(() => {
    api.get<Appointment[]>('/api/appointments')
      .then(res => setAppointments(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const todayAppts = appointments.filter(a => a.appointmentDate?.slice(0, 10) === today)
  const scheduled  = appointments.filter(a => a.status === 'Scheduled').length
  const completed  = appointments.filter(a => a.status === 'Completed').length
  const uniquePatients = new Set(appointments.map(a => a.patientId)).size

  const stats = [
    { label: "Today's Appointments", value: todayAppts.length, icon: CalendarDays, color: 'text-[var(--color-primary)]',  bg: 'bg-[var(--color-primary-50)]' },
    { label: 'Total Patients',        value: uniquePatients,   icon: Users,         color: 'text-blue-600',                bg: 'bg-blue-50' },
    { label: 'Pending',               value: scheduled,        icon: Clock,         color: 'text-amber-600',               bg: 'bg-amber-50' },
    { label: 'Completed',             value: completed,        icon: CheckCircle2,  color: 'text-emerald-600',             bg: 'bg-emerald-50' },
  ]

  const todayLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <PageContainer>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">Good morning, Doctor</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">{email} · {todayLabel}</p>
        </div>
        <Button asChild>
          <Link to="/doctor/appointments">View all appointments</Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`flex items-center justify-center w-11 h-11 rounded-xl ${bg}`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                {loading
                  ? <Skeleton className="h-7 w-10 mb-1" />
                  : <p className="text-2xl font-bold text-[var(--color-text)]">{value}</p>
                }
                <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Today's schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Schedule</CardTitle>
          <CardDescription>
            {loading
              ? 'Loading…'
              : `${todayAppts.length} appointment${todayAppts.length !== 1 ? 's' : ''} scheduled for today`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-lg border border-[var(--color-border)]">
                  <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              ))
            : todayAppts.length === 0
              ? (
                <div className="text-center py-10">
                  <CalendarDays className="w-8 h-8 text-[var(--color-text-subtle)] mx-auto mb-2" />
                  <p className="text-sm text-[var(--color-text-muted)]">No appointments scheduled for today.</p>
                </div>
              )
              : todayAppts.map(appt => (
                <div key={appt.id} className="flex items-center gap-4 p-3 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-gray-50)] transition-colors">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[var(--color-primary-50)] flex items-center justify-center">
                    <CalendarDays className="w-4 h-4 text-[var(--color-primary)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--color-text)] truncate">{appt.patientName}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{appt.startTime} – {appt.endTime}</p>
                  </div>
                  {statusBadge(appt.status)}
                </div>
              ))
          }
        </CardContent>
      </Card>

      {/* Recent appointments */}
      {!loading && appointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Appointments</CardTitle>
            <CardDescription>Your last 5 appointments across all dates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {appointments.slice(0, 5).map(appt => (
              <div key={appt.id} className="flex items-center gap-4 p-3 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-gray-50)] transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-text)] truncate">{appt.patientName}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {new Date(appt.appointmentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {appt.startTime}
                  </p>
                </div>
                {statusBadge(appt.status)}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </PageContainer>
  )
}
