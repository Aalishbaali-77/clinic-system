import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export function PatientAppointments() {
  return (
    <PageContainer>
      <Card>
        <CardHeader>
          <CardTitle>My Appointments</CardTitle>
          <CardDescription>All your past and upcoming appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[var(--color-text-muted)]">Appointments list coming soon…</p>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
