import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Activity, Eye, EyeOff, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'

export function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState<string | null>(null)

  const { login, getRole } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login({ email, password })
      const role = getRole()
      if (role === 'Admin')  navigate('/admin/dashboard')
      else if (role === 'Doctor') navigate('/doctor/dashboard')
      else navigate('/patient/dashboard')
    } catch {
      setError('Invalid email or password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-950">

      {/* Animated gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-20 w-[500px] h-[500px] bg-indigo-600 rounded-full opacity-20 blur-3xl animate-blob" />
        <div className="absolute top-1/2 -right-40 w-[420px] h-[420px] bg-violet-600 rounded-full opacity-20 blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute -bottom-40 left-1/4 w-[360px] h-[360px] bg-purple-700 rounded-full opacity-15 blur-3xl animate-blob animation-delay-4000" />
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)', backgroundSize: '60px 60px' }}
        />
      </div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="w-full max-w-sm relative z-10 space-y-6"
      >
        {/* Brand mark */}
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
            <p className="text-sm text-indigo-300 mt-0.5">Clinic Management System</p>
          </div>
        </div>

        {/* Glassmorphic card */}
        <div
          className="rounded-2xl p-6 space-y-5"
          style={{
            background: 'rgba(255,255,255,0.06)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.12)',
            boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
          }}
        >
          <div>
            <h2 className="text-xl font-bold text-white">Sign in</h2>
            <p className="text-sm text-indigo-300 mt-0.5">Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl bg-red-500/15 border border-red-500/25 px-3 py-2.5 text-sm text-red-300"
              >
                {error}
              </motion.div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium text-indigo-200">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                required
                className="flex h-10 w-full rounded-xl px-3 text-sm text-white placeholder:text-white/25 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
                onFocus={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.11)' }}
                onBlur={e =>  { e.currentTarget.style.background = 'rgba(255,255,255,0.07)' }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium text-indigo-200">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="flex h-10 w-full rounded-xl px-3 pr-10 text-sm text-white placeholder:text-white/25 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.12)',
                  }}
                  onFocus={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.11)' }}
                  onBlur={e =>  { e.currentTarget.style.background = 'rgba(255,255,255,0.07)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/35 hover:text-white/70 cursor-pointer transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02, boxShadow: '0 0 35px rgba(99,102,241,0.5)' }}
              whileTap={{ scale: 0.97 }}
              className="w-full h-11 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', boxShadow: '0 4px 20px rgba(79,70,229,0.35)' }}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Signing in…' : 'Sign in'}
            </motion.button>
          </form>
        </div>

        <p className="text-center text-sm text-indigo-400">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-white hover:text-indigo-200 transition-colors">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
