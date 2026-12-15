'use client'

import { useState, FormEvent } from 'react'

interface RenameDialogProps {
  title: string
  currentName: string
  onConfirm: (newName: string) => void
  onCancel: () => void
  loading?: boolean
}

export default function RenameDialog({ title, currentName, onConfirm, onCancel, loading = false }: RenameDialogProps) {
  const [newName, setNewName] = useState(currentName)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (newName.trim() && newName !== currentName) {
      onConfirm(newName.trim())
    }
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
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="px-6 py-4 border-b border-rule flex items-center gap-3">
          <div className="w-9 h-9 cut-sm bg-paper-2 flex items-center justify-center flex-shrink-0" aria-hidden="true">
            <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </div>
          <h4 className="text-base font-display font-semibold text-ink">{title}</h4>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5">
            <label htmlFor="rename-input" className="label block mb-1.5">New name</label>
            <input
              id="rename-input"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="field"
              autoFocus
              disabled={loading}
            />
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
              type="submit"
              disabled={loading || !newName.trim() || newName === currentName}
              className="key key--primary"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" aria-hidden="true" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Renaming…
                </>
              ) : (
                'Rename'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
