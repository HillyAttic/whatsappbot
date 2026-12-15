'use client'

import { useState, useEffect, FormEvent } from 'react'
import { CATEGORIES, CATEGORY_NAMES } from '@/lib/document-categories'

interface DocumentRecord {
  id: string
  phone?: string
  title: string
  filePath: string
  uploadedAt?: string
  category?: string
  fiscalYear?: string | null
  subCategory?: string | null
}

interface DocumentFormData {
  title: string
  file: File | null
  files: File[]
  category: string
  fiscalYear: string | null
  subCategory: string | null
}

interface UploadPreset {
  category?: string
  fiscalYear?: string | null
  subCategory?: string | null
}

interface DocumentFormProps {
  initial?: DocumentRecord
  preset?: UploadPreset
  onSubmit: (data: DocumentFormData) => void
  onCancel: () => void
  categoryConfig?: Record<string, { fiscalYears: string[]; subCategories: string[] }>
}

const selectChevron = "bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20d%3D%22M6%209l4%204%204-4%22%20fill%3D%22none%22%20stroke%3D%22%23555c6b%22%20stroke-width%3D%222%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px_16px] bg-[right_10px_center] bg-no-repeat pr-9 appearance-none"

export default function DocumentForm({ initial, preset, onSubmit, onCancel, categoryConfig }: DocumentFormProps) {
  const [title, setTitle] = useState(initial?.title || '')
  const [file, setFile] = useState<File | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const isMultiMode = !initial && files.length > 1
  const [category, setCategory] = useState(initial?.category || preset?.category || '')
  const [fiscalYear, setFiscalYear] = useState<string>(initial?.fiscalYear || preset?.fiscalYear || '')
  const [subCategory, setSubCategory] = useState<string>(initial?.subCategory || preset?.subCategory || '')
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})

  const categoriesToUse = categoryConfig || CATEGORIES
  const categoryNames = Object.keys(categoriesToUse)
  const catConfig = category ? categoriesToUse[category] : null

  const handleCategoryChange = (val: string) => {
    setCategory(val)
    setFiscalYear('')
    setSubCategory('')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const newErrors: Partial<Record<string, string>> = {}

    if (!isMultiMode && !title.trim()) newErrors.title = 'Title is required.'

    // Category is only required when creating new documents
    if (!initial && !category) newErrors.category = 'Category is required.'

    if (!initial && files.length === 0) newErrors.file = 'File is required.'

    // Validate fiscal year and subcategory only if category is selected
    if (category && catConfig) {
      if (catConfig.fiscalYears.length > 0 && !fiscalYear) {
        newErrors.fiscalYear = 'Fiscal year is required.'
      }
      if (catConfig.subCategories.length > 0 && !subCategory) {
        newErrors.subCategory = 'Sub-category is required.'
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit({
      title: title.trim(),
      file: files.length === 1 ? files[0] : null,
      files,
      category,
      fiscalYear: fiscalYear || null,
      subCategory: subCategory || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {!isMultiMode && (
        <div>
          <label htmlFor="doc-title" className="label block mb-1.5">Title</label>
          <input
            type="text"
            id="doc-title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter document title"
            aria-invalid={errors.title ? 'true' : undefined}
            className="field"
          />
          <p role="alert" className="min-h-[1lh] mt-1 text-xs text-danger">{errors.title}</p>
        </div>
      )}

      <div>
        <label htmlFor="doc-category" className="label block mb-1.5">Category</label>
        <select
          id="doc-category"
          name="category"
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          aria-invalid={errors.category ? 'true' : undefined}
          className={`field ${selectChevron}`}
        >
          <option value="">Select category</option>
          {categoryNames.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <p role="alert" className="min-h-[1lh] mt-1 text-xs text-danger">{errors.category}</p>
      </div>

      {catConfig && catConfig.fiscalYears.length > 0 && (
        <div>
          <label htmlFor="doc-fy" className="label block mb-1.5">Fiscal Year</label>
          <select
            id="doc-fy"
            name="fiscalYear"
            value={fiscalYear}
            onChange={(e) => setFiscalYear(e.target.value)}
            aria-invalid={errors.fiscalYear ? 'true' : undefined}
            className={`field ${selectChevron}`}
          >
            <option value="">Select fiscal year</option>
            {catConfig.fiscalYears.map((fy) => (
              <option key={fy} value={fy}>{fy}</option>
            ))}
          </select>
          <p role="alert" className="min-h-[1lh] mt-1 text-xs text-danger">{errors.fiscalYear}</p>
        </div>
      )}

      {catConfig && catConfig.subCategories.length > 0 && (
        <div>
          <label htmlFor="doc-subcat" className="label block mb-1.5">Sub-Category</label>
          <select
            id="doc-subcat"
            name="subCategory"
            value={subCategory}
            onChange={(e) => setSubCategory(e.target.value)}
            aria-invalid={errors.subCategory ? 'true' : undefined}
            className={`field ${selectChevron}`}
          >
            <option value="">Select sub-category</option>
            {catConfig.subCategories.map((sc) => (
              <option key={sc} value={sc}>{sc}</option>
            ))}
          </select>
          <p role="alert" className="min-h-[1lh] mt-1 text-xs text-danger">{errors.subCategory}</p>
        </div>
      )}

      <div>
        <label htmlFor="doc-file" className="label block mb-1.5">
          {initial ? <>File <span className="text-muted font-normal">(optional, leave empty to keep existing)</span></> : 'File'}
          {!initial && <span className="text-muted font-normal"> (select multiple to bulk upload)</span>}
        </label>
        <input
          type="file"
          id="doc-file"
          name="file"
          aria-label="File"
          multiple={!initial}
          onChange={(e) => {
            const selected = e.target.files ? Array.from(e.target.files) : []
            setFiles(selected)
            setFile(selected[0] || null)
          }}
          className="field file:mr-3 file:py-1 file:px-3 file:border-0 file:rounded file:text-xs file:font-medium file:cursor-pointer file:bg-paper-2 file:text-ink hover:file:bg-paper-3 file:transition-colors"
        />
        <p role="alert" className="min-h-[1lh] mt-1 text-xs text-danger">{errors.file}</p>
        {isMultiMode && (
          <div className="mt-3">
            <p className="text-xs text-muted mb-1.5">
              {files.length} files selected. Filenames will be used as titles.
            </p>
            <div className="max-h-32 overflow-y-auto space-y-0.5">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 px-2.5 py-1.5 cut-sm bg-paper-2 text-xs text-ink-2">
                  <svg className="w-3 h-3 text-muted flex-shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <span className="truncate flex-1">{f.name}</span>
                  <span className="text-muted ml-auto flex-shrink-0 font-mono">{(f.size / 1024).toFixed(0)} KB</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-3 border-t border-rule">
        <button
          type="button"
          onClick={onCancel}
          className="key key--ghost"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="key key--primary"
        >
          {initial ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  )
}
