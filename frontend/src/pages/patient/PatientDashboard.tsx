import { CalendarDays, ClipboardList, UserRound, PlusCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { staggerContainer, fadeUp } from '@/lib/motion'

const stats = [
  { label: 'Upcoming',      value: 2,  icon: CalendarDays,  grad: 'from-indigo-500 to-violet-500' },
  { label: 'Completed',     value: 14, icon: ClipboardList, grad: 'from-emerald-500 to-teal-500' },
  { label: 'Prescriptions', value: 5,  icon: UserRound,     grad: 'from-blue-500 to-cyan-500' },
]

export function PatientDashboard() {
  return (
    <PageContainer>
      {/* Welcome header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Welcome back
            </span>
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">Here&apos;s what&apos;s happening with your health today.</p>
        </div>
        <Button asChild>
          <Link to="/patient/book">
            <PlusCircle className="w-4 h-4" />
            Book appointment
          </Link>
        </Button>
      </motion.div>

      {/* Stats */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {stats.map(({ label, value, icon: Icon, grad }) => (
          <motion.div
            key={label}
            variants={fadeUp}
            whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
          >
            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br ${grad} shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[var(--color-text)]">
                    <AnimatedNumber value={value} />
                  </p>
                  <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Upcoming appointments */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
            <CardDescription>Your next scheduled visits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2].map((i, idx) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + idx * 0.08 }}
                whileHover={{ x: 4, transition: { duration: 0.15 } }}
                className="flex items-center gap-4 p-3 rounded-xl border border-[var(--color-border)] hover:border-indigo-200 hover:bg-indigo-50/40 transition-colors cursor-default"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
                  <CalendarDays className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="h-3.5 w-40 rounded-full bg-[var(--color-gray-200)] animate-pulse" />
                  <div className="h-3 w-28 rounded-full bg-[var(--color-gray-100)] animate-pulse" />
                </div>
                <Badge variant="success">Scheduled</Badge>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </motion.div>
    </PageContainer>
  )
}
