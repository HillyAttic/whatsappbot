'use client'

import { useState } from 'react'

interface PasswordConfirmDialogProps {
  onConfirm: (password: string) => Promise<void>
  onCancel: () => void
  title?: string
  message?: string
}

export default function PasswordConfirmDialog({
  onConfirm,
  onCancel,
  title = 'Confirm your identity',
  message = 'Please enter your password to continue'
}: PasswordConfirmDialogProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password) {
      setError('Password is required')
      return
    }

    setLoading(true)
    setError('')

    try {
      await onConfirm(password)
    } catch (err: any) {
      setError(err.message || 'Invalid password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-graphite/60 modal-backdrop flex items-center justify-center z-[400]"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="cut bg-paper shadow-card max-w-sm w-full mx-4"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="px-6 py-4 border-b border-rule">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 cut-sm bg-paper-2 flex items-center justify-center flex-shrink-0" aria-hidden="true">
              <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-display font-semibold text-ink">{title}</h3>
              <p className="text-xs text-muted mt-0.5">{message}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div role="alert" className="mb-4 p-3 cut-sm bg-paper-2 border-danger flex items-center gap-2" style={{ borderColor: 'var(--color-error)' }}>
              <svg className="w-4 h-4 text-danger flex-shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <span className="text-sm font-medium text-danger">{error}</span>
            </div>
          )}

          <div className="mb-5">
            <label htmlFor="confirm-password" className="label block mb-1.5">
              Admin password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              placeholder="Enter your password"
              className="field font-mono"
              autoFocus
              disabled={loading}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="key key--ghost flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !password}
              className="key key--primary flex-1"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-accent-ink/30 border-t-accent-ink rounded-full animate-spin" aria-hidden="true" />
                  Verifying…
                </>
              ) : (
                'Confirm'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
