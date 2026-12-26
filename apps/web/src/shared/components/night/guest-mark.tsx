import { cn } from '@/src/shared/utils/cn'
import type { Guest } from '@/src/shared/guests'

type GuestMarkProps = {
  guest: Guest
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClass = {
  sm: 'ni-guest-mark--sm',
  md: 'ni-guest-mark--md',
  lg: 'ni-guest-mark--lg',
} as const

/** 嘉宾字标：不用头像，保持仪表盘的排印感。 */
export function GuestMark({ guest, size = 'sm', className }: GuestMarkProps) {
  return (
    <span className={cn('ni-guest-mark', sizeClass[size], className)} aria-hidden="true">
      {guest.initials}
    </span>
  )
}
