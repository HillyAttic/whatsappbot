'use client'

import { FormEvent } from 'react'

interface ConfirmDialogProps {
  message: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export default function ConfirmDialog({ message, onConfirm, onCancel, loading = false }: ConfirmDialogProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onConfirm()
  }

  return (
    <div
      className="fixed inset-0 bg-graphite/60 modal-backdrop flex items-center justify-center z-[400]"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="cut bg-paper shadow-card max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-label="Confirm deletion"
      >
        <div className="px-6 py-4 border-b border-rule flex items-center gap-3">
          <div className="w-9 h-9 cut-sm bg-paper-2 flex items-center justify-center flex-shrink-0" aria-hidden="true">
            <svg className="w-5 h-5 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <h4 className="text-base font-display font-semibold text-ink">Confirm deletion</h4>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5">
            <p className="text-ink text-sm leading-relaxed">{message}</p>
          </div>

          <div className="px-6 py-4 border-t border-rule flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="key key--ghost"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="key key--danger"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" aria-hidden="true" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Deleting…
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
