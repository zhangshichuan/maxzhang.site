import { AnimatePresence, motion } from 'framer-motion'
import { ImagePlus, Loader2, Lock, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslations } from '@/src/i18n/client'
import { cn } from '@/src/shared/utils/cn'

const MAX_FILES = 10

interface UploadDialogProps {
  open: boolean
  onClose: () => void
  onUploaded: (slug: string) => void
}

interface PickedFile {
  id: string
  file: File
  preview: string
}

export function UploadDialog({ open, onClose, onUploaded }: UploadDialogProps) {
  const t = useTranslations('UploadDialog')
  const [picked, setPicked] = useState<PickedFile[]>([])
  const pickedRef = useRef<PickedFile[]>([])
  const [captionZh, setCaptionZh] = useState('')
  const [captionEn, setCaptionEn] = useState('')
  const [location, setLocation] = useState('')
  const [tags, setTags] = useState('')
  const [password, setPassword] = useState('')
  const [needsLogin, setNeedsLogin] = useState(false)
  const [configured, setConfigured] = useState(true)
  const [dragging, setDragging] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const sequence = useRef(0)
  const [portalReady, setPortalReady] = useState(false)

  // Portal into <body> so the dialog escapes .ni-shell's stacking context.
  useEffect(() => setPortalReady(true), [])

  // 每次打开都重新确认会话与口令配置，避免过期的“需要登录”状态。
  useEffect(() => {
    if (!open) return
    let cancelled = false
    fetch('/api/photos/status')
      .then((response) => response.json())
      .then((data: { admin?: boolean; configured?: boolean }) => {
        if (cancelled) return
        setNeedsLogin(!data.admin)
        setConfigured(data.configured !== false)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [open])

  const releasePreviews = (items: PickedFile[]) => {
    for (const item of items) URL.revokeObjectURL(item.preview)
  }

  const replacePicked = (next: PickedFile[]) => {
    pickedRef.current = next
    setPicked(next)
  }

  useEffect(() => {
    return () => releasePreviews(pickedRef.current)
  }, [])

  const reset = () => {
    releasePreviews(pickedRef.current)
    replacePicked([])
    setCaptionZh('')
    setCaptionEn('')
    setLocation('')
    setTags('')
    setPassword('')
    setNeedsLogin(false)
    setConfigured(true)
    setError(null)
    setDragging(false)
  }

  const close = () => {
    if (submitting) return
    reset()
    onClose()
  }

  const appendFiles = (files: File[]) => {
    const images = files.filter((file) => file.type.startsWith('image/'))
    if (images.length === 0) return
    const current = pickedRef.current
    if (current.length + images.length > MAX_FILES) {
      setError(t('tooMany'))
      return
    }
    const next = [
      ...current,
      ...images.map((file) => ({
        id: `f-${Date.now()}-${sequence.current++}`,
        file,
        preview: URL.createObjectURL(file),
      })),
    ]
    replacePicked(next)
    setError(null)
  }

  const removeFile = (id: string) => {
    const current = pickedRef.current
    const target = current.find((item) => item.id === id)
    if (!target) return
    URL.revokeObjectURL(target.preview)
    replacePicked(current.filter((item) => item.id !== id))
  }

  const setCover = (id: string) => {
    const current = pickedRef.current
    const index = current.findIndex((item) => item.id === id)
    if (index <= 0) return
    replacePicked([current[index], ...current.slice(0, index), ...current.slice(index + 1)])
  }

  const submit = async () => {
    if (submitting || picked.length === 0 || !configured) return
    setSubmitting(true)
    setError(null)

    try {
      if (needsLogin) {
        const loginResponse = await fetch('/api/photos/login', {
          method: 'POST',
          headers: { 'x-admin-request': '1', 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        })
        if (!loginResponse.ok) {
          const loginData = (await loginResponse.json().catch(() => ({}))) as { error?: string }
          if (loginData.error === 'not_configured') {
            setConfigured(false)
            setError(t('notConfigured'))
          } else {
            setError(t('invalidPassword'))
          }
          return
        }
        setNeedsLogin(false)
      }

      const form = new FormData()
      for (const { file } of picked) form.append('files', file)
      form.append('captionZh', captionZh)
      form.append('captionEn', captionEn)
      form.append('location', location)
      form.append('tags', tags)

      const response = await fetch('/api/photos/upload', {
        method: 'POST',
        headers: { 'x-admin-request': '1' },
        body: form,
      })
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; slug?: string; error?: string }
      if (response.ok && data.slug) {
        const slug = data.slug
        reset()
        onUploaded(slug)
        return
      }
      if (response.status === 401) {
        setNeedsLogin(true)
        setError(t('loginRequired'))
      } else {
        setError(data.error || t('error'))
      }
    } catch {
      setError(t('error'))
    } finally {
      setSubmitting(false)
    }
  }

  const content = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="upload-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.2 }}
          className="ni-dialog-backdrop"
          onClick={close}
          aria-hidden="true"
        />
      )}
      {open && (
        <motion.div
          key="upload-shell"
          className="ni-dialog-shell"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('title')}
            className="ni-dialog"
            initial={{ opacity: 0, y: 20, scale: 0.992 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.994, transition: { duration: 0.16 } }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
          >
            <div className="ni-dialog-head">
              <div>
                <p className="ni-kicker ni-mono">{t('kicker')}</p>
                <h2 className="ni-dialog-title">{t('title')}</h2>
              </div>
              <button type="button" className="ni-dialog-close" onClick={close} aria-label={t('close')}>
                <X className="size-4" />
              </button>
            </div>

            <div className="ni-dialog-body">
              {!configured && (
                <div className="ni-dialog-error" role="alert">
                  {t('notConfigured')}
                </div>
              )}

              <div
                role="button"
                tabIndex={0}
                className={cn('ni-dropzone', dragging && 'is-dragging', submitting && 'is-disabled')}
                aria-label={t('pickFiles')}
                aria-disabled={submitting}
                onClick={() => {
                  if (!submitting) fileRef.current?.click()
                }}
                onKeyDown={(event) => {
                  if (submitting) return
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    fileRef.current?.click()
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault()
                  if (!submitting) setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setDragging(false)
                  if (!submitting) appendFiles(Array.from(event.dataTransfer.files))
                }}
              >
                <span className="ni-dropzone-icon">
                  <ImagePlus className="size-4" strokeWidth={1.75} />
                </span>
                <span className="ni-dropzone-text">
                  {dragging ? t('dropActive') : t('pickFiles')}
                  {picked.length > 0 && !dragging ? ` · ${picked.length} ${t('selected')}` : ''}
                </span>
                <span className="ni-dropzone-hint">Max 10</span>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? [])
                  event.target.value = ''
                  appendFiles(files)
                }}
              />

              {picked.length > 0 && (
                <div className="ni-picked">
                  {picked.map((item, index) => (
                    <div key={item.id} className={cn('ni-picked-item', index === 0 && 'is-cover')}>
                      <img src={item.preview} alt="" />
                      {index === 0 ? (
                        <span className="ni-picked-cover ni-mono">{t('cover')}</span>
                      ) : (
                        <button
                          type="button"
                          className="ni-picked-cover ni-picked-cover--action ni-mono"
                          onClick={() => setCover(item.id)}
                          disabled={submitting}
                        >
                          {t('setCover')}
                        </button>
                      )}
                      <button
                        type="button"
                        className="ni-picked-remove"
                        onClick={() => removeFile(item.id)}
                        disabled={submitting}
                        aria-label={t('remove')}
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="ni-fields">
                <label className="ni-field">
                  <span className="ni-field-label">
                    <span>{t('captionZh')}</span>
                    <span>{t('required')}</span>
                  </span>
                  <input
                    className="ni-input"
                    placeholder={t('captionZhPlaceholder')}
                    value={captionZh}
                    onChange={(event) => setCaptionZh(event.target.value)}
                    disabled={submitting}
                  />
                </label>
                <label className="ni-field">
                  <span className="ni-field-label">
                    <span>{t('captionEn')}</span>
                    <span>{t('optional')}</span>
                  </span>
                  <input
                    className="ni-input"
                    placeholder={t('captionEnPlaceholder')}
                    value={captionEn}
                    onChange={(event) => setCaptionEn(event.target.value)}
                    disabled={submitting}
                  />
                </label>
                <label className="ni-field">
                  <span className="ni-field-label">
                    <span>{t('location')}</span>
                    <span>{t('optional')}</span>
                  </span>
                  <input
                    className="ni-input"
                    placeholder={t('locationPlaceholder')}
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    disabled={submitting}
                  />
                </label>
                <label className="ni-field">
                  <span className="ni-field-label">
                    <span>{t('tags')}</span>
                    <span>{t('optional')}</span>
                  </span>
                  <input
                    className="ni-input"
                    placeholder={t('tagsPlaceholder')}
                    value={tags}
                    onChange={(event) => setTags(event.target.value)}
                    disabled={submitting}
                  />
                </label>
              </div>
              <p className="ni-dialog-hint">{t('exifNote')}</p>

              {needsLogin && (
                <label className="ni-field">
                  <span className="ni-field-label">
                    <span>
                      <Lock className="size-3" aria-hidden="true" /> {t('password')}
                    </span>
                    <span>{t('required')}</span>
                  </span>
                  <input
                    className="ni-input"
                    type="password"
                    placeholder={t('password')}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={submitting}
                  />
                </label>
              )}

              {error && (
                <div className="ni-dialog-error" role="alert">
                  {error}
                </div>
              )}
            </div>

            <div className="ni-dialog-actions">
              <p className="ni-dialog-note">
                {picked.length} / {MAX_FILES}
              </p>
              <button
                type="button"
                className="ni-btn"
                onClick={submit}
                disabled={submitting || picked.length === 0 || !captionZh.trim() || !configured}
              >
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                {submitting ? t('submitting') : t('submit')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  if (!portalReady) return null
  return createPortal(content, document.body)
}
