import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export function BookAppointment() {
  return (
    <PageContainer>
      <Card>
        <CardHeader>
          <CardTitle>Book an Appointment</CardTitle>
          <CardDescription>Select a doctor, date, and time slot</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[var(--color-text-muted)]">Booking form coming soon…</p>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
