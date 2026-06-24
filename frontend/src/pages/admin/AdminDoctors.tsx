import { useEffect, useState } from 'react'
import { Stethoscope, Plus, Trash2, Loader2, Search } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import api from '@/services/api'
import type { Doctor } from '@/types'

interface CreateForm {
  email: string
  password: string
  firstName: string
  lastName: string
  specialization: string
  phone: string
  licenseNumber: string
  consultationFee: string
}

const EMPTY_FORM: CreateForm = {
  email: '', password: '', firstName: '', lastName: '',
  specialization: '', phone: '', licenseNumber: '', consultationFee: '',
}

export function AdminDoctors() {
  const [doctors, setDoctors]     = useState<Doctor[]>([])
  const [loading, setLoading]     = useState(true)
  const [query, setQuery]         = useState('')
  const [showForm, setShowForm]   = useState(false)
  const [form, setForm]           = useState<CreateForm>(EMPTY_FORM)
  const [saving, setSaving]       = useState(false)
  const [deleting, setDeleting]   = useState<number | null>(null)
  const [error, setError]         = useState<string | null>(null)
  const [success, setSuccess]     = useState<string | null>(null)

  const load = () => {
    api.get<Doctor[]>('/api/doctors')
      .then(res => setDoctors(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = doctors.filter(d =>
    `${d.firstName} ${d.lastName} ${d.specialization} ${d.email}`
      .toLowerCase()
      .includes(query.toLowerCase())
  )

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      await api.post('/api/doctors', {
        ...form,
        role: 'Doctor',
        consultationFee: parseFloat(form.consultationFee) || 0,
      })
      setSuccess('Doctor created successfully.')
      setForm(EMPTY_FORM)
      setShowForm(false)
      load()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Failed to create doctor.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this doctor? This action cannot be undone.')) return
    setDeleting(id)
    try {
      await api.delete(`/api/doctors/${id}`)
      setDoctors(prev => prev.filter(d => d.id !== id))
      setSuccess('Doctor removed.')
    } catch {
      setError('Failed to delete doctor.')
    } finally {
      setDeleting(null)
    }
  }

  const field = (key: keyof CreateForm, label: string, type = 'text', placeholder = '') => (
    <div className="space-y-1.5">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        type={type}
        placeholder={placeholder}
        value={form[key]}
        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
        required
      />
    </div>
  )

  return (
    <PageContainer>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text)] tracking-tight">Doctors</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
            {loading ? 'Loading…' : `${doctors.length} doctor${doctors.length !== 1 ? 's' : ''} registered`}
          </p>
        </div>
        <Button onClick={() => { setShowForm(v => !v); setError(null); setSuccess(null) }}>
          <Plus className="w-4 h-4" />
          {showForm ? 'Cancel' : 'Add doctor'}
        </Button>
      </div>

      {/* Feedback banners */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
      )}
      {success && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">{success}</div>
      )}

      {/* Create form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Doctor</CardTitle>
            <CardDescription>This creates a user account and doctor profile together</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {field('firstName',       'First name',        'text', 'Jane')}
              {field('lastName',        'Last name',         'text', 'Smith')}
              {field('email',           'Email address',     'email','doctor@clinic.com')}
              {field('password',        'Temporary password','password', '••••••••')}
              {field('specialization',  'Specialization',    'text', 'Cardiology')}
              {field('phone',           'Phone number',      'tel',  '+1 555 000 0000')}
              {field('licenseNumber',   'License number',    'text', 'LIC-12345')}
              {field('consultationFee', 'Consultation fee',  'number','150')}

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? 'Creating…' : 'Create doctor'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-subtle)]" />
        <Input
          placeholder="Search by name, specialization or email…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Doctors table */}
      <Card>
        <CardHeader>
          <CardTitle>All Doctors</CardTitle>
          <CardDescription>
            {loading ? 'Loading…' : `${filtered.length} result${filtered.length !== 1 ? 's' : ''}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-8 w-16 rounded-md" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-14">
              <Stethoscope className="w-10 h-10 text-[var(--color-text-subtle)] mx-auto mb-3" />
              <p className="text-sm text-[var(--color-text-muted)]">
                {query ? 'No doctors match your search.' : 'No doctors registered yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-gray-50)]">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide">Doctor</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide hidden md:table-cell">Specialization</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide hidden lg:table-cell">Phone</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide hidden lg:table-cell">Fee</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {filtered.map(doc => (
                    <tr key={doc.id} className="hover:bg-[var(--color-gray-50)] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[var(--color-primary-50)] flex items-center justify-center shrink-0">
                            <Stethoscope className="w-4 h-4 text-[var(--color-primary)]" />
                          </div>
                          <div>
                            <p className="font-medium text-[var(--color-text)]">{doc.firstName} {doc.lastName}</p>
                            <p className="text-xs text-[var(--color-text-muted)]">{doc.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <span className="text-[var(--color-text-muted)]">{doc.specialization}</span>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <span className="text-[var(--color-text-muted)]">{doc.phone || '—'}</span>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <span className="font-medium text-[var(--color-text)]">${doc.consultationFee}</span>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={doc.isActive ? 'success' : 'secondary'}>
                          {doc.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={deleting === doc.id}
                          onClick={() => handleDelete(doc.id)}
                          className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                        >
                          {deleting === doc.id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <Trash2 className="w-3.5 h-3.5" />
                          }
                        </Button>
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
