'use client'

import { useState } from 'react'
import { CATEGORIES, CATEGORY_NAMES } from '@/lib/document-categories'
import RenameDialog from './RenameDialog'
import ConfirmDialog from './ConfirmDialog'

export interface DocumentRecord {
  id: string
  phone?: string
  title: string
  filePath: string
  uploadedAt?: string
  category?: string
  fiscalYear?: string | null
  subCategory?: string | null
}

export interface UploadPreset {
  category: string
  fiscalYear: string | null
  subCategory: string | null
}

interface DocumentListProps {
  documents: DocumentRecord[]
  onEdit: (document: DocumentRecord) => void
  onDelete: (document: DocumentRecord) => void
  onUpload: (preset: UploadPreset) => void
  getAuthToken: () => string | null
  categoryConfig?: Record<string, { fiscalYears: string[]; subCategories: string[] }>
  onDocumentsChanged?: () => void
}

type FileExt = 'pdf' | 'doc' | 'docx' | 'xls' | 'xlsx' | 'jpg' | 'jpeg' | 'png' | 'gif' | string

function getFileExtension(filePath: string): string {
  const parts = filePath.split('.')
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : ''
}

function getFileIcon(ext: string): { label: string; tone: string } {
  const map: Record<string, { label: string; tone: string }> = {
    pdf:  { label: '.pdf',  tone: 'text-danger' },
    doc:  { label: '.doc',  tone: 'text-accent' },
    docx: { label: '.doc',  tone: 'text-accent' },
    xls:  { label: '.xls',  tone: 'text-success' },
    xlsx: { label: '.xls',  tone: 'text-success' },
    jpg:  { label: '.jpg',  tone: 'text-ink-2' },
    jpeg: { label: '.jpg',  tone: 'text-ink-2' },
    png:  { label: '.png',  tone: 'text-ink-2' },
    gif:  { label: '.gif',  tone: 'text-ink-2' },
  }
  const key = (ext || '').toLowerCase()
  return map[key] || { label: key ? `.${key}` : 'file', tone: 'text-muted' }
}

function DocRow({ doc, onEdit, onDelete, getAuthToken, pad = 'px-4' }: {
  doc: DocumentRecord
  onEdit: () => void
  onDelete: () => void
  getAuthToken: () => string | null
  pad?: string
}) {
  const [isLoadingUrl, setIsLoadingUrl] = useState(false)
  const ext = getFileExtension(doc.filePath)
  const icon = getFileIcon(ext)

  const handleView = async () => {
    try {
      setIsLoadingUrl(true)
      const token = getAuthToken()
      const response = await fetch(`/api/admin/documents/${doc.id}/download-url`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!response.ok) throw new Error('Failed to get download URL')
      const data = await response.json()
      window.open(data.url, '_blank')
    } catch (error) {
      console.error('Error viewing document:', error)
      alert('Failed to open document. Please try again.')
    } finally {
      setIsLoadingUrl(false)
    }
  }

  return (
    <div className={`flex items-center gap-3 ${pad} py-2 hover:bg-paper-2 group transition-colors border-b border-rule last:border-0`}>
      <span className={`inline-flex items-center justify-center w-10 h-5 flex-shrink-0 text-[11px] font-medium border border-rule rounded-sm ${icon.tone}`}>
        {icon.label}
      </span>
      <span className="text-sm text-ink flex-1 min-w-0 truncate">{doc.title}</span>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={handleView}
          disabled={isLoadingUrl}
          className="key key--sm key--icon key--ghost hit"
          title="View"
          aria-label={`View ${doc.title}`}
        >
          {isLoadingUrl ? (
            <svg className="w-3.5 h-3.5 animate-spin" aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="key key--sm key--icon key--ghost hit"
          title="Edit"
          aria-label={`Edit ${doc.title}`}
        >
          <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="key key--sm key--icon key--ghost hit"
          title="Delete"
          aria-label={`Delete ${doc.title}`}
        >
          <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        </button>
      </div>
    </div>
  )
}

function UploadButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="key key--sm"
    >
      <svg className="w-3 h-3" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
      Upload
    </button>
  )
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`w-3.5 h-3.5 text-muted transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
      aria-hidden="true"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  )
}

interface RenameTarget {
  type: 'category' | 'fiscalYear' | 'subCategory'
  category: string
  fiscalYear?: string
  subCategory?: string
  currentName: string
}

interface DeleteTarget {
  type: 'category' | 'fiscalYear' | 'subCategory'
  category: string
  fiscalYear?: string
  subCategory?: string
  name: string
}

export default function DocumentList({
  documents, onEdit, onDelete, onUpload, getAuthToken,
  categoryConfig, onDocumentsChanged,
}: DocumentListProps & { categoryConfig?: Record<string, { fiscalYears: string[]; subCategories: string[] }> }) {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set())
  const [renameTarget, setRenameTarget] = useState<RenameTarget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [isRenaming, setIsRenaming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const toggle = (key: string) => {
    setOpenSections(prev => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  const handleRename = async (newName: string) => {
    if (!renameTarget) return

    try {
      setIsRenaming(true)
      const token = getAuthToken()
      const response = await fetch('/api/admin/rename', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type: renameTarget.type,
          category: renameTarget.category,
          fiscalYear: renameTarget.fiscalYear,
          subCategory: renameTarget.subCategory,
          newName
        })
      })

      if (!response.ok) {
        throw new Error('Failed to rename')
      }

      // Update open sections keys to reflect the renamed item
      setOpenSections(prev => {
        const next = new Set<string>()
        const oldName = renameTarget.currentName

        if (renameTarget.type === 'category') {
          for (const key of prev) {
            if (key === oldName) {
              next.add(newName)
            } else if (key.startsWith(`${oldName}||`)) {
              next.add(key.replace(`${oldName}||`, `${newName}||`))
            } else {
              next.add(key)
            }
          }
        } else if (renameTarget.type === 'fiscalYear') {
          const category = renameTarget.category
          const oldFyKey = `${category}||${oldName}`
          const newFyKey = `${category}||${newName}`
          for (const key of prev) {
            if (key === oldFyKey) {
              next.add(newFyKey)
            } else {
              next.add(key)
            }
          }
        } else {
          for (const key of prev) {
            next.add(key)
          }
        }

        return next
      })

      // Refresh documents from parent
      if (onDocumentsChanged) {
        onDocumentsChanged()
      }
    } catch (error) {
      console.error('Error renaming:', error)
      alert('Failed to rename. Please try again.')
    } finally {
      setIsRenaming(false)
      setRenameTarget(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      setIsDeleting(true)
      const token = getAuthToken()
      const response = await fetch('/api/admin/delete-category', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type: deleteTarget.type,
          category: deleteTarget.category,
          fiscalYear: deleteTarget.fiscalYear,
          subCategory: deleteTarget.subCategory
        })
      })

      if (!response.ok) {
        throw new Error('Failed to delete')
      }

      // Remove the deleted item from open sections
      setOpenSections(prev => {
        const next = new Set<string>()
        const deletedName = deleteTarget.name

        if (deleteTarget.type === 'category') {
          for (const key of prev) {
            if (key !== deletedName && !key.startsWith(`${deletedName}||`)) {
              next.add(key)
            }
          }
        } else if (deleteTarget.type === 'fiscalYear') {
          const category = deleteTarget.category
          const deletedFyKey = `${category}||${deletedName}`
          for (const key of prev) {
            if (key !== deletedFyKey) {
              next.add(key)
            }
          }
        } else {
          for (const key of prev) {
            next.add(key)
          }
        }
        return next
      })

      // Refresh documents from parent
      if (onDocumentsChanged) {
        onDocumentsChanged()
      }
    } catch (error) {
      console.error('Error deleting:', error)
      alert('Failed to delete. Please try again.')
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  const getLeafDocs = (category: string, fiscalYear: string | null, subCategory: string | null) =>
    documents.filter(d =>
      d.category === category &&
      (d.fiscalYear ?? null) === fiscalYear &&
      (d.subCategory ?? null) === subCategory
    )

  const uncategorised = documents.filter(d => !d.category)

  const configToUse = categoryConfig || CATEGORIES
  const categoryNames = Object.keys(configToUse).reverse()

  return (
    <div className="space-y-2.5">
      {categoryNames.map(category => {
        const config = configToUse[category]
        const catOpen = openSections.has(category)
        const catDocCount = documents.filter(d => d.category === category).length

        return (
          <div key={category} className="cut bg-paper overflow-hidden">
            {/* Category header */}
            <div className="flex items-center gap-2.5 px-4 py-3 bg-paper-2 hover:bg-paper-3 transition-colors group">
              <button
                type="button"
                onClick={() => toggle(category)}
                aria-expanded={catOpen}
                className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
              >
                <ChevronIcon open={catOpen} />
                <span className="text-sm font-display font-medium text-ink flex-1 truncate">{category}</span>
                {catDocCount > 0 && (
                  <span className="num text-xs font-medium text-accent bg-accent-wash px-1.5 py-0.5 rounded-sm">
                    {catDocCount}
                  </span>
                )}
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setRenameTarget({ type: 'category', category, currentName: category })
                  }}
                  className="key key--sm key--icon key--ghost"
                  title="Rename category"
                  aria-label={`Rename category ${category}`}
                >
                  <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                  </svg>
                </button>
                {config.fiscalYears.length === 0 && (
                  <UploadButton onClick={() => onUpload({ category, fiscalYear: null, subCategory: null })} />
                )}
              </div>
            </div>

            {catOpen && (
              <div>
                {/* No fiscal year: show docs directly */}
                {config.fiscalYears.length === 0 && (() => {
                  const leafDocs = getLeafDocs(category, null, null)
                  return (
                    <div>
                      {leafDocs.length === 0 ? (
                        <p className="text-xs text-muted pl-10 pr-4 py-3">No documents uploaded</p>
                      ) : leafDocs.map(doc => (
                        <DocRow key={doc.id} doc={doc} onEdit={() => onEdit(doc)} onDelete={() => onDelete(doc)} getAuthToken={getAuthToken} pad="pl-10 pr-4" />
                      ))}
                    </div>
                  )
                })()}

                {/* Has fiscal years */}
                {config.fiscalYears.map(fy => {
                  const fyKey = `${category}||${fy}`
                  const fyOpen = openSections.has(fyKey)
                  const fyDocCount = documents.filter(d => d.category === category && d.fiscalYear === fy).length

                  return (
                    <div key={fy} className="border-t border-rule first:border-t-0">
                      {/* FY header */}
                      <div className="flex items-center gap-2 pl-7 pr-4 py-2.5 hover:bg-paper-2 transition-colors group">
                        <button
                          type="button"
                          onClick={() => toggle(fyKey)}
                          aria-expanded={fyOpen}
                          className="flex items-center gap-2 flex-1 min-w-0 text-left"
                        >
                          <ChevronIcon open={fyOpen} />
                          <span className="text-xs font-medium text-ink-2 flex-1 truncate">{fy}</span>
                          {fyDocCount > 0 && (
                            <span className="num text-xs text-muted">{fyDocCount}</span>
                          )}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setRenameTarget({ type: 'fiscalYear', category, fiscalYear: fy, currentName: fy })
                            }}
                            className="key key--sm key--icon key--ghost"
                            title="Rename fiscal year"
                            aria-label={`Rename fiscal year ${fy}`}
                          >
                            <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                            </svg>
                          </button>
                          {config.subCategories.length === 0 && (
                            <UploadButton onClick={() => onUpload({ category, fiscalYear: fy, subCategory: null })} />
                          )}
                        </div>
                      </div>

                      {fyOpen && (
                        <div>
                          {/* No sub-categories: show docs directly under FY */}
                          {config.subCategories.length === 0 && (() => {
                            const leafDocs = getLeafDocs(category, fy, null)
                            return (
                              <div>
                                {leafDocs.length === 0 ? (
                                  <p className="text-xs text-muted pl-12 pr-4 py-2">No documents uploaded</p>
                                ) : leafDocs.map(doc => (
                                  <DocRow key={doc.id} doc={doc} onEdit={() => onEdit(doc)} onDelete={() => onDelete(doc)} getAuthToken={getAuthToken} pad="pl-12 pr-4" />
                                ))}
                              </div>
                            )
                          })()}

                          {/* Sub-categories */}
                          {config.subCategories.map(sc => {
                            const leafDocs = getLeafDocs(category, fy, sc)
                            return (
                              <div key={sc} className="border-t border-rule first:border-t-0">
                                <div className="flex items-center gap-2 pl-12 pr-4 py-2 group">
                                  <span className="text-xs font-medium text-ink-2 flex-1 truncate">{sc}</span>
                                  {leafDocs.length > 0 && (
                                    <span className="num text-xs text-muted">{leafDocs.length}</span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setRenameTarget({ type: 'subCategory', category, fiscalYear: fy, subCategory: sc, currentName: sc })
                                    }}
                                    className="key key--sm key--icon key--ghost"
                                    title="Rename subcategory"
                                    aria-label={`Rename sub-category ${sc}`}
                                  >
                                    <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                                    </svg>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setDeleteTarget({ type: 'subCategory', category, fiscalYear: fy, subCategory: sc, name: sc })
                                    }}
                                    className="key key--sm key--icon key--ghost"
                                    title="Delete subcategory"
                                    aria-label={`Delete sub-category ${sc}`}
                                  >
                                    <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                    </svg>
                                  </button>
                                  <UploadButton onClick={() => onUpload({ category, fiscalYear: fy, subCategory: sc })} />
                                </div>
                                <div>
                                  {leafDocs.length === 0 ? (
                                    <p className="text-xs text-muted pl-16 pr-4 py-1.5">No documents uploaded</p>
                                  ) : leafDocs.map(doc => (
                                    <DocRow key={doc.id} doc={doc} onEdit={() => onEdit(doc)} onDelete={() => onDelete(doc)} getAuthToken={getAuthToken} pad="pl-16 pr-4" />
                                  ))}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}

      {/* Uncategorised legacy documents */}
      {uncategorised.length > 0 && (
        <div className="cut bg-paper overflow-hidden">
          <div className="px-4 py-3 bg-paper-2 border-b border-rule">
            <span className="text-sm font-medium text-ink-2">Uncategorised</span>
          </div>
          <div>
            {uncategorised.map(doc => (
              <DocRow key={doc.id} doc={doc} onEdit={() => onEdit(doc)} onDelete={() => onDelete(doc)} getAuthToken={getAuthToken} />
            ))}
          </div>
        </div>
      )}

      {/* Rename Dialog */}
      {renameTarget && (
        <RenameDialog
          title={`Rename ${renameTarget.type === 'category' ? 'category' : renameTarget.type === 'fiscalYear' ? 'fiscal year' : 'subcategory'}`}
          currentName={renameTarget.currentName}
          onConfirm={handleRename}
          onCancel={() => setRenameTarget(null)}
          loading={isRenaming}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <ConfirmDialog
          message={`Delete "${deleteTarget.name}" ${deleteTarget.type}? ${
            deleteTarget.type === 'subCategory'
              ? 'This will remove the subcategory from the configuration but will NOT delete any documents.'
              : 'This will remove it from the configuration but will NOT delete any documents.'
          }`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={isDeleting}
        />
      )}
    </div>
  )
}
