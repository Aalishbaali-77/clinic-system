import { useEffect, useState } from 'react'
import { Users, Search } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/services/api'
import type { Appointment } from '@/types'

interface PatientRow {
  patientId: number
  patientName: string
  appointmentCount: number
  lastVisit: string
  lastStatus: string
}

function statusBadge(status: string) {
  switch (status) {
    case 'Scheduled': return <Badge variant="default">Scheduled</Badge>
    case 'Completed': return <Badge variant="success">Completed</Badge>
    case 'Cancelled': return <Badge variant="destructive">Cancelled</Badge>
    case 'NoShow':    return <Badge variant="warning">No Show</Badge>
    default:          return <Badge variant="secondary">{status}</Badge>
  }
}

export function AdminPatients() {
  const [rows, setRows]     = useState<PatientRow[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery]   = useState('')

  useEffect(() => {
    api.get<Appointment[]>('/api/appointments')
      .then(res => {
        // Build unique patient list from appointments
        const map = new Map<number, PatientRow>()
        res.data
          .slice()
          .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime())
          .forEach(appt => {
            if (!map.has(appt.patientId)) {
              map.set(appt.patientId, {
                patientId: appt.patientId,
                patientName: appt.patientName,
                appointmentCount: 1,
                lastVisit: appt.appointmentDate,
                lastStatus: appt.status,
              })
            } else {
              const existing = map.get(appt.patientId)!
              existing.appointmentCount += 1
            }
          })
        setRows(Array.from(map.values()))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = rows.filter(r =>
    r.patientName.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <PageContainer>
      <div>
        <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">Patients</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
          {loading ? 'Loading…' : `${rows.length} patient${rows.length !== 1 ? 's' : ''} found`}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-subtle)]" />
        <Input
          placeholder="Search by patient name…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Patients</CardTitle>
          <CardDescription>
            {loading ? 'Loading…' : `${filtered.length} result${filtered.length !== 1 ? 's' : ''} · Derived from appointment records`}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-14">
              <Users className="w-10 h-10 text-[var(--color-text-subtle)] mx-auto mb-3" />
              <p className="text-sm text-[var(--color-text-muted)]">
                {query ? 'No patients match your search.' : 'No patient data found.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-gray-50)]">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide">Patient</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide hidden md:table-cell">Appointments</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide hidden lg:table-cell">Last Visit</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide">Last Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {filtered.map(row => (
                    <tr key={row.patientId} className="hover:bg-[var(--color-gray-50)] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                            <Users className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-[var(--color-text)]">{row.patientName}</p>
                            <p className="text-xs text-[var(--color-text-muted)]">Patient #{row.patientId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <span className="font-medium text-[var(--color-text)]">{row.appointmentCount}</span>
                        <span className="text-[var(--color-text-muted)]"> visit{row.appointmentCount !== 1 ? 's' : ''}</span>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <span className="text-[var(--color-text-muted)]">
                          {new Date(row.lastVisit).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {statusBadge(row.lastStatus)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </PageContainer>
  )
}
