import { lazy, Suspense } from 'react'
import { useTranslations } from '@/src/i18n/client'

const MermaidInner = lazy(() => import('./mermaid'))

function MermaidFallback() {
  const t = useTranslations('Mermaid')
  return (
    <div
      className="my-12 flex items-center justify-center rounded-lg border p-10"
      style={{ borderColor: 'var(--separator)', background: 'var(--bg-secondary)' }}
    >
      <span className="text-muted-foreground text-sm font-medium">{t('loading')}</span>
    </div>
  )
}

export function Mermaid({ chart }: { chart: string }) {
  return (
    <Suspense fallback={<MermaidFallback />}>
      <MermaidInner chart={chart} />
    </Suspense>
  )
}
