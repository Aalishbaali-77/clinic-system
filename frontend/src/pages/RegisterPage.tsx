import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Activity, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { staggerContainer, fadeUp } from '@/lib/motion'

export function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', role: 'Patient' as 'Patient' | 'Doctor',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await register(form)
      navigate(form.role === 'Doctor' ? '/doctor/dashboard' : '/patient/dashboard')
    } catch {
      setError('Registration failed. Please check your details and try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'flex h-10 w-full rounded-xl px-3 text-sm text-white placeholder:text-white/25 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400'
  const inputStyle = { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }
  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.currentTarget.style.background = 'rgba(255,255,255,0.11)' }
  const onBlur  = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)' }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-950">

      {/* Animated blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-20 w-[480px] h-[480px] bg-violet-600 rounded-full opacity-20 blur-3xl animate-blob" />
        <div className="absolute bottom-0 -left-40 w-[420px] h-[420px] bg-indigo-600 rounded-full opacity-20 blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute top-1/3 left-1/2 w-[300px] h-[300px] bg-purple-700 rounded-full opacity-15 blur-3xl animate-blob animation-delay-4000" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)', backgroundSize: '60px 60px' }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="w-full max-w-sm relative z-10 space-y-6"
      >
        {/* Brand */}
        <div className="flex flex-col items-center gap-3 text-center">
          <motion.div
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="flex items-center justify-center w-14 h-14 rounded-2xl"
            style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)',
              boxShadow: '0 8px 32px rgba(99,102,241,0.45)',
            }}
          >
            <Activity className="w-7 h-7 text-white" />
          </motion.div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">ClinicOS</h1>
            <p className="text-sm text-indigo-300 mt-0.5">Create your account</p>
          </div>
        </div>

        {/* Glassmorphic form card */}
        <div
          className="rounded-2xl p-6"
          style={{
            background: 'rgba(255,255,255,0.06)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.12)',
            boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
          }}
        >
          <div className="mb-5">
            <h2 className="text-xl font-bold text-white">Get started</h2>
            <p className="text-sm text-indigo-300 mt-0.5">Fill in your details to create an account</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="space-y-4"
            >
              {error && (
                <motion.div
                  variants={fadeUp}
                  className="rounded-xl bg-red-500/15 border border-red-500/25 px-3 py-2.5 text-sm text-red-300"
                >
                  {error}
                </motion.div>
              )}

              <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="firstName" className="text-xs font-medium text-indigo-200">First name</label>
                  <input id="firstName" placeholder="Jane" value={form.firstName} onChange={set('firstName')} required className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="lastName" className="text-xs font-medium text-indigo-200">Last name</label>
                  <input id="lastName" placeholder="Doe" value={form.lastName} onChange={set('lastName')} required className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="space-y-1.5">
                <label htmlFor="email" className="text-xs font-medium text-indigo-200">Email address</label>
                <input id="email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
              </motion.div>

              <motion.div variants={fadeUp} className="space-y-1.5">
                <label htmlFor="password" className="text-xs font-medium text-indigo-200">Password</label>
                <input id="password" type="password" placeholder="Min. 8 characters" value={form.password} onChange={set('password')} required className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
              </motion.div>

              <motion.div variants={fadeUp} className="space-y-1.5">
                <label htmlFor="role" className="text-xs font-medium text-indigo-200">I am a</label>
                <select
                  id="role"
                  value={form.role}
                  onChange={set('role')}
                  className="flex h-10 w-full rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
                  style={inputStyle}
                  onFocus={onFocus}
                  onBlur={onBlur}
                >
                  <option value="Patient" className="bg-slate-900">Patient</option>
                  <option value="Doctor"  className="bg-slate-900">Doctor</option>
                </select>
              </motion.div>

              <motion.div variants={fadeUp}>
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02, boxShadow: '0 0 35px rgba(99,102,241,0.5)' }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full h-11 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-1"
                  style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', boxShadow: '0 4px 20px rgba(79,70,229,0.35)' }}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {loading ? 'Creating account…' : 'Create account'}
                </motion.button>
              </motion.div>
            </motion.div>
          </form>
        </div>

        <p className="text-center text-sm text-indigo-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-white hover:text-indigo-200 transition-colors">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
