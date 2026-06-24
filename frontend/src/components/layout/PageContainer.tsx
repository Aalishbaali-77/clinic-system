import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: React.ReactNode
  className?: string
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <main
      className={cn(
        'flex-1 overflow-y-auto bg-[var(--color-background)]',
        'p-6 md:p-8',
        className
      )}
    >
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {children}
      </div>
    </main>
  )
}
