'use client'

import { useTranslations } from '@/src/i18n/client'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { AnimatedFigure } from './motion/animated-figure'
import { variantClass } from './motion/tones'

type ClaimStatus = 'supported' | 'unsupported' | 'contradicted'

interface Claim {
  text: string
  status: ClaimStatus
  evidence?: ReactNode
  source?: string
}

interface ClaimAuditProps {
  label: string
  caption?: ReactNode
  kicker?: ReactNode
  title?: ReactNode
  claims: readonly Claim[]
}

/**
 * A claim-by-claim audit of an answer. Supported, unsupported and contradicted
 * claims use the same three-role color system as the rest of the site; the
 * evidence is available on demand instead of in a wall of footnotes.
 */
export function ClaimAudit({ label, caption, kicker, title, claims }: ClaimAuditProps) {
  const t = useTranslations('Mdx')
  const [open, setOpen] = useState<number | null>(0)

  if (claims.length === 0) return null

  const count = (status: ClaimStatus) => claims.filter((claim) => claim.status === status).length

  return (
    <AnimatedFigure
      kicker={kicker}
      title={title}
      label={label}
      caption={caption}
      className="mdx-instrument mdx-claims-figure"
    >
      <div className="mdx-claims">
        <div className="mdx-claims-summary">
          {(['supported', 'unsupported', 'contradicted'] as const).map((status) => (
            <span className={variantClass('mdx-claim-chip', status)} key={status}>
              {t(status)} {count(status)}
            </span>
          ))}
        </div>

        <ol className="mdx-claim-list">
          {claims.map((claim, index) => {
            const expanded = open === index
            return (
              <li className={variantClass('mdx-claim', claim.status)} key={index}>
                <button
                  type="button"
                  className="mdx-claim-button"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : index)}
                >
                  <span className={variantClass('mdx-claim-status', claim.status)}>{t(claim.status)}</span>
                  <span className="mdx-claim-text">{claim.text}</span>
                  <span className="mdx-claim-toggle" aria-hidden="true">
                    {expanded ? '−' : '+'}
                  </span>
                </button>
                {expanded && claim.evidence ? (
                  <div className="mdx-claim-evidence">
                    <p>{claim.evidence}</p>
                    {claim.source ? <span className="mdx-claim-source">{claim.source}</span> : null}
                  </div>
                ) : null}
              </li>
            )
          })}
        </ol>

        <table className="mdx-sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t('tableClaim')}</th>
              <th scope="col">{t('tableStatus')}</th>
              <th scope="col">{t('tableEvidence')}</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((claim, index) => (
              <tr key={index}>
                <th scope="row">{claim.text}</th>
                <td>{claim.status}</td>
                <td>{typeof claim.evidence === 'string' ? claim.evidence : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnimatedFigure>
  )
}
