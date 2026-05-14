import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  tone?: 'plain' | 'soft' | 'feature'
  className?: string
}

export default function Card({ children, tone = 'plain', className = '' }: Props) {
  const toneClass =
    tone === 'soft' ? 'card card--soft' : tone === 'feature' ? 'card card--feature' : 'card'
  return (
    <section className={`${toneClass} ${className}`}>
      {children}
      <style jsx>{`
        .card--feature {
          background: linear-gradient(160deg, var(--blue-faint) 0%, var(--surface) 60%);
          box-shadow: var(--shadow-md);
        }
      `}</style>
    </section>
  )
}
