import { CalendarDays, ClipboardList, UserRound, PlusCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

const stats = [
  { label: 'Upcoming',    value: '2',  icon: CalendarDays, color: 'text-[var(--color-primary)]',   bg: 'bg-[var(--color-primary-50)]' },
  { label: 'Completed',   value: '14', icon: ClipboardList, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Prescriptions', value: '5', icon: UserRound,   color: 'text-blue-600',    bg: 'bg-blue-50' },
]

export function PatientDashboard() {
  return (
    <PageContainer>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">Welcome back</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">Here's what's happening with your health today.</p>
        </div>
        <Button asChild>
          <Link to="/patient/book">
            <PlusCircle className="w-4 h-4" />
            Book appointment
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`flex items-center justify-center w-11 h-11 rounded-xl ${bg}`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--color-text)]">{value}</p>
                <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upcoming appointments placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Appointments</CardTitle>
          <CardDescription>Your next scheduled visits</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2].map(i => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-gray-50)] transition-colors">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[var(--color-primary-50)] flex items-center justify-center">
                <CalendarDays className="w-4 h-4 text-[var(--color-primary)]" />
              </div>
              <div className="flex-1 min-w-0">
                <Skeleton className="h-4 w-40 mb-1" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Badge variant="success">Scheduled</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </PageContainer>
  )
}
