import { useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2, XCircle, Filter, Loader2 } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import api from '@/services/api'
import type { Appointment } from '@/types'

const FILTERS = ['All', 'Scheduled', 'Completed', 'Cancelled', 'NoShow'] as const
type Filter = typeof FILTERS[number]

function statusBadge(status: string) {
  switch (status) {
    case 'Scheduled': return <Badge variant="default">Scheduled</Badge>
    case 'Completed': return <Badge variant="success">Completed</Badge>
    case 'Cancelled': return <Badge variant="destructive">Cancelled</Badge>
    case 'NoShow':    return <Badge variant="warning">No Show</Badge>
    default:          return <Badge variant="secondary">{status}</Badge>
  }
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

export function DoctorAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading]           = useState(true)
  const [filter, setFilter]             = useState<Filter>('All')
  const [updating, setUpdating]         = useState<number | null>(null)

  useEffect(() => {
    api.get<Appointment[]>('/api/appointments')
      .then(res => setAppointments(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'All'
    ? appointments
    : appointments.filter(a => a.status === filter)

  const updateStatus = async (id: number, status: Appointment['status']) => {
    setUpdating(id)
    try {
      await api.put(`/api/appointments/${id}`, { status })
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    } catch {
    } finally {
      setUpdating(null)
    }
  }

  const counts: Record<string, number> = {}
  FILTERS.forEach(f => {
    counts[f] = f === 'All' ? appointments.length : appointments.filter(a => a.status === f).length
  })

  return (
    <PageContainer>
      <div>
        <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">Appointments</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-0.5">Manage and update your patient appointments</p>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-[var(--color-text-muted)] shrink-0" />
        {FILTERS.map(f => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer',
              filter === f
                ? 'bg-[var(--color-primary)] text-white'
                : 'bg-[var(--color-gray-100)] text-[var(--color-text-muted)] hover:bg-[var(--color-gray-200)]'
            )}
          >
            {f === 'NoShow' ? 'No Show' : f}
            {!loading && ` (${counts[f]})`}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {filter === 'All' ? 'All Appointments' : filter === 'NoShow' ? 'No Show Appointments' : `${filter} Appointments`}
          </CardTitle>
          <CardDescription>
            {loading ? 'Loading…' : `${filtered.length} record${filtered.length !== 1 ? 's' : ''} found`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-lg border border-[var(--color-border)]">
                  <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-36" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-8 w-24 rounded-md" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-14">
              <CalendarDays className="w-10 h-10 text-[var(--color-text-subtle)] mx-auto mb-3" />
              <p className="text-sm text-[var(--color-text-muted)]">No appointments found for this filter.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(appt => (
                <div
                  key={appt.id}
                  className="flex items-center gap-4 p-4 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-gray-50)] transition-colors"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[var(--color-primary-50)] flex items-center justify-center">
                    <CalendarDays className="w-4 h-4 text-[var(--color-primary)]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--color-text)] truncate">{appt.patientName}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {fmtDate(appt.appointmentDate)} · {appt.startTime} – {appt.endTime}
                    </p>
                    {appt.notes && (
                      <p className="text-xs text-[var(--color-text-subtle)] mt-0.5 truncate">{appt.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {statusBadge(appt.status)}

                    {appt.status === 'Scheduled' && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updating === appt.id}
                          onClick={() => updateStatus(appt.id, 'Completed')}
                          className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 text-xs"
                        >
                          {updating === appt.id
                            ? <Loader2 className="w-3 h-3 animate-spin" />
                            : <CheckCircle2 className="w-3 h-3" />
                          }
                          Complete
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updating === appt.id}
                          onClick={() => updateStatus(appt.id, 'Cancelled')}
                          className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 text-xs"
                        >
                          {updating === appt.id
                            ? <Loader2 className="w-3 h-3 animate-spin" />
                            : <XCircle className="w-3 h-3" />
                          }
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </PageContainer>
  )
}
