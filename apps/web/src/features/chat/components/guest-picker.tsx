import { Fragment, useState } from 'react'
import type { Locale } from '@/i18n/routing'
import type { Translator } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils/cn'
import {
  GUESTS,
  GUEST_GROUPS,
  guestName,
  localizedText,
  MAX_TABLE_GUESTS,
  TABLE_PRESETS,
  type GuestGroupFilter,
  type GuestId,
} from '../model/guests'
import { GuestMark } from './guest-mark'

type GuestPickerProps = {
  selected: GuestId[]
  onToggle: (id: GuestId) => void
  onPreset: (guests: GuestId[]) => void
  onBack: () => void
  t: Translator
  locale: Locale
}

/**
 * 人物名录：点开一张卡片先看这位人物的思路、特点和一个可以开场的问题，
 * 再决定要不要请上桌。一桌最多三位，开聊按钮在底部托盘。
 */
export function GuestPicker({ selected, onToggle, onPreset, onBack, t, locale }: GuestPickerProps) {
  const [filter, setFilter] = useState<GuestGroupFilter>('all')
  const [focusId, setFocusId] = useState<GuestId>(GUESTS[0].id)
  const visibleGuests = filter === 'all' ? GUESTS : GUESTS.filter((guest) => guest.group === filter)
  const focusedGuest = visibleGuests.find((guest) => guest.id === focusId) ?? visibleGuests[0]
  const focusedId = focusedGuest?.id ?? null
  const focusedSelected = focusedId ? selected.includes(focusedId) : false
  const atLimit = selected.length >= MAX_TABLE_GUESTS

  const selectFilter = (next: GuestGroupFilter) => {
    setFilter(next)
    const list = next === 'all' ? GUESTS : GUESTS.filter((guest) => guest.group === next)
    if (!list.some((guest) => guest.id === focusId) && list[0]) setFocusId(list[0].id)
  }

  return (
    <div className="ch-picker">
      <div className="ch-picker-intro">
        <button type="button" className="ch-back ch-mono" onClick={onBack}>
          <span aria-hidden="true">←</span> {t('back')}
        </button>
        <p className="ch-mono ch-picker-eyebrow">{t('lobbyEyebrow')}</p>
        <h2 className="ch-picker-title">{t('lobbyTitle')}</h2>
        <p className="ch-picker-desc">{t('lobbyDesc')}</p>
      </div>

      <div className="ch-presets">
        <span className="ch-mono ch-presets-label">{t('recommended')}</span>
        {TABLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="ch-preset"
            onClick={() => {
              setFilter('all')
              if (preset.guests[0]) setFocusId(preset.guests[0])
              onPreset([...preset.guests])
            }}
          >
            {localizedText(preset.label, locale)}
          </button>
        ))}
      </div>

      <div className="ch-filters" role="group" aria-label={t('filterLabel')}>
        {GUEST_GROUPS.map((group) => {
          const count = group.id === 'all' ? GUESTS.length : GUESTS.filter((guest) => guest.group === group.id).length
          return (
            <button
              key={group.id}
              type="button"
              className={cn('ch-filter', filter === group.id && 'is-active')}
              aria-pressed={filter === group.id}
              onClick={() => selectFilter(group.id)}
            >
              {localizedText(group.label, locale)}
              <span>{String(count).padStart(2, '0')}</span>
            </button>
          )
        })}
      </div>

      {atLimit && (
        <p className="ch-picker-hint ch-mono" role="status">
          {t('maxHint', { max: MAX_TABLE_GUESTS })}
        </p>
      )}

      <ul className="ch-guest-grid">
        {visibleGuests.map((guest) => {
          const selectedIndex = selected.indexOf(guest.id)
          const isSelected = selectedIndex >= 0
          const isFocused = focusedId === guest.id
          return (
            <Fragment key={guest.id}>
              <li>
                <button
                  type="button"
                  className={cn('ch-guest-card', isSelected && 'is-selected', isFocused && 'is-focused')}
                  aria-pressed={isSelected}
                  aria-expanded={isFocused}
                  onClick={() => setFocusId(guest.id)}
                >
                  <span className="ch-guest-top">
                    <span className="ch-mono ch-guest-index">
                      {String(GUESTS.findIndex((item) => item.id === guest.id) + 1).padStart(2, '0')}
                    </span>
                    <GuestMark guest={guest} />
                    <span className="ch-mono ch-guest-state">
                      {isSelected ? `0${selectedIndex + 1}` : isFocused ? '·' : '+'}
                    </span>
                  </span>
                  <span className="ch-guest-name">{guestName(guest, locale)}</span>
                  <span className="ch-mono ch-guest-field">{localizedText(guest.field, locale)}</span>
                  <span className="ch-guest-tagline">{localizedText(guest.tagline, locale)}</span>
                </button>
              </li>
              {isFocused && (
                <li className="ch-dossier-item">
                  <div className="ch-dossier">
                    <div className="ch-dossier-head">
                      <GuestMark guest={guest} size="lg" />
                      <div>
                        <span className="ch-mono ch-dossier-field">{localizedText(guest.field, locale)}</span>
                        <h3>{guestName(guest, locale)}</h3>
                        <p className="ch-dossier-known">{localizedText(guest.knownFor, locale)}</p>
                      </div>
                    </div>
                    <p className="ch-dossier-tagline">{localizedText(guest.tagline, locale)}</p>
                    <dl className="ch-dossier-list">
                      <div>
                        <dt>{t('picker.traits')}</dt>
                        <dd>
                          <ul className="ch-traits">
                            {guest.traits.map((trait) => (
                              <li key={trait.en}>{localizedText(trait, locale)}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt>{t('picker.ask')}</dt>
                        <dd>
                          {locale === 'zh'
                            ? `「${localizedText(guest.ask, locale)}」`
                            : `“${localizedText(guest.ask, locale)}”`}
                        </dd>
                      </div>
                      <div className="ch-dossier-wide">
                        <dt>{t('picker.starter')}</dt>
                        <dd>{localizedText(guest.starter, locale)}</dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      className={cn('ch-dossier-toggle', focusedSelected && 'is-selected')}
                      onClick={() => onToggle(guest.id)}
                      disabled={!focusedSelected && atLimit}
                      aria-pressed={focusedSelected}
                    >
                      {focusedSelected ? `${t('picker.selected')} · ${t('picker.remove')}` : t('picker.add')}
                    </button>
                  </div>
                </li>
              )}
            </Fragment>
          )
        })}
      </ul>
    </div>
  )
}
