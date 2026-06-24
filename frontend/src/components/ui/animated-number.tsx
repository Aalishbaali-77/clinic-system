import { useEffect } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

interface AnimatedNumberProps {
  value: number
  className?: string
  suffix?: string
}

export function AnimatedNumber({ value, className, suffix = '' }: AnimatedNumberProps) {
  const raw = useMotionValue(0)
  const spring = useSpring(raw, { stiffness: 70, damping: 22 })
  const display = useTransform(spring, (v) => `${Math.round(v).toLocaleString()}${suffix}`)

  useEffect(() => {
    raw.set(value)
  }, [value, raw])

  return <motion.span className={className}>{display}</motion.span>
}
