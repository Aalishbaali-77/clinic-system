import { useEffect, useState } from 'react'
import { CalendarDays, Users, CheckCircle2, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { staggerContainer, fadeUp } from '@/lib/motion'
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

const statConfig = [
  { key: 'today',    label: "Today's Appointments", grad: 'from-indigo-500 to-violet-500', icon: CalendarDays },
  { key: 'patients', label: 'Total Patients',        grad: 'from-blue-500 to-cyan-500',    icon: Users },
  { key: 'pending',  label: 'Pending',               grad: 'from-amber-500 to-orange-500', icon: Clock },
  { key: 'done',     label: 'Completed',             grad: 'from-emerald-500 to-teal-500', icon: CheckCircle2 },
]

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
  const todayAppts    = appointments.filter(a => a.appointmentDate?.slice(0, 10) === today)
  const uniquePatients = new Set(appointments.map(a => a.patientId)).size
  const scheduled     = appointments.filter(a => a.status === 'Scheduled').length
  const completed     = appointments.filter(a => a.status === 'Completed').length

  const statValues: Record<string, number> = {
    today: todayAppts.length, patients: uniquePatients, pending: scheduled, done: completed,
  }

  const todayLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <PageContainer>
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Good morning, Doctor
            </span>
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">{email} · {todayLabel}</p>
        </div>
        <Button asChild>
          <Link to="/doctor/appointments">View all appointments</Link>
        </Button>
      </motion.div>

      {/* Stats */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statConfig.map(({ key, label, grad, icon: Icon }) => (
          <motion.div
            key={key}
            variants={fadeUp}
            whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
          >
            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br ${grad} shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  {loading
                    ? <Skeleton className="h-7 w-10 mb-1" />
                    : <p className="text-2xl font-bold text-[var(--color-text)]">
                        <AnimatedNumber value={statValues[key]} />
                      </p>
                  }
                  <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Today's schedule */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.28 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s Schedule</CardTitle>
            <CardDescription>
              {loading
                ? 'Loading…'
                : `${todayAppts.length} appointment${todayAppts.length !== 1 ? 's' : ''} scheduled for today`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl border border-[var(--color-border)]">
                    <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
                    <div className="flex-1 space-y-1.5"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-28" /></div>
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
                : todayAppts.map((appt, idx) => (
                  <motion.div
                    key={appt.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.07 }}
                    whileHover={{ x: 4, transition: { duration: 0.15 } }}
                    className="flex items-center gap-4 p-3 rounded-xl border border-[var(--color-border)] hover:border-indigo-200 hover:bg-indigo-50/40 transition-colors"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
                      <CalendarDays className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--color-text)] truncate">{appt.patientName}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">{appt.startTime} – {appt.endTime}</p>
                    </div>
                    {statusBadge(appt.status)}
                  </motion.div>
                ))
            }
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent appointments */}
      {!loading && appointments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.38 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Recent Appointments</CardTitle>
              <CardDescription>Your last 5 appointments across all dates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {appointments.slice(0, 5).map((appt, idx) => (
                <motion.div
                  key={appt.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 + idx * 0.06 }}
                  whileHover={{ x: 4, transition: { duration: 0.15 } }}
                  className="flex items-center gap-4 p-3 rounded-xl border border-[var(--color-border)] hover:border-indigo-200 hover:bg-indigo-50/40 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--color-text)] truncate">{appt.patientName}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {new Date(appt.appointmentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {appt.startTime}
                    </p>
                  </div>
                  {statusBadge(appt.status)}
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </PageContainer>
  )
}
