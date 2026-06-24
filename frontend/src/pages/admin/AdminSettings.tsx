import { useEffect, useState } from 'react'
import { Building2, Loader2, Save, CheckCircle2 } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/services/api'
import type { ClinicSettings } from '@/types'

const EMPTY: ClinicSettings = {
  clinicName: '', address: '', phone: '', email: '',
  openTime: '08:00', closeTime: '18:00', currency: 'USD',
}

export function AdminSettings() {
  const [form, setForm]         = useState<ClinicSettings>(EMPTY)
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [error, setError]       = useState<string | null>(null)

  useEffect(() => {
    api.get<ClinicSettings>('/api/admin/settings')
      .then(res => setForm(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const set = (key: keyof ClinicSettings) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(prev => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaved(false)
    setSaving(true)
    try {
      await api.put('/api/admin/settings', form)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError('Failed to save settings. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const field = (
    key: keyof ClinicSettings,
    label: string,
    type = 'text',
    placeholder = '',
    half = false,
  ) => (
    <div className={half ? '' : 'sm:col-span-2'}>
      <div className="space-y-1.5">
        <Label htmlFor={key}>{label}</Label>
        {loading
          ? <Skeleton className="h-9 w-full rounded-md" />
          : (
            <Input
              id={key}
              type={type}
              placeholder={placeholder}
              value={form[key]}
              onChange={set(key)}
              required
            />
          )
        }
      </div>
    </div>
  )

  return (
    <PageContainer>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">Clinic Settings</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">Manage clinic information and business hours</p>
        </div>
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--color-primary-50)]">
          <Building2 className="w-5 h-5 text-[var(--color-primary)]" />
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
      )}
      {saved && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Settings saved successfully.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Clinic info */}
        <Card>
          <CardHeader>
            <CardTitle>Clinic Information</CardTitle>
            <CardDescription>Basic details about your clinic</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {field('clinicName', 'Clinic name',   'text', 'City Health Clinic')}
              {field('address',    'Address',        'text', '123 Main Street, City, State')}
              {field('phone',      'Phone number',   'tel',  '+1 555 000 0000', true)}
              {field('email',      'Email address',  'email','contact@clinic.com', true)}
            </div>
          </CardContent>
        </Card>

        {/* Business hours */}
        <Card>
          <CardHeader>
            <CardTitle>Business Hours</CardTitle>
            <CardDescription>Set the clinic's daily opening and closing times</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {field('openTime',  'Opening time', 'time', '08:00', true)}
              {field('closeTime', 'Closing time', 'time', '18:00', true)}
            </div>
          </CardContent>
        </Card>

        {/* Currency */}
        <Card>
          <CardHeader>
            <CardTitle>Billing</CardTitle>
            <CardDescription>Currency used for consultation fees</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-w-xs">
              <div className="space-y-1.5">
                <Label htmlFor="currency">Currency code</Label>
                {loading
                  ? <Skeleton className="h-9 w-full rounded-md" />
                  : (
                    <Input
                      id="currency"
                      placeholder="USD"
                      value={form.currency}
                      onChange={set('currency')}
                      maxLength={3}
                      className="uppercase"
                      required
                    />
                  )
                }
                <p className="text-xs text-[var(--color-text-muted)]">3-letter ISO currency code (e.g. USD, EUR, GBP)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save */}
        <div className="flex justify-end">
          <Button type="submit" disabled={saving || loading} size="lg">
            {saving
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
              : <><Save className="w-4 h-4" /> Save settings</>
            }
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
