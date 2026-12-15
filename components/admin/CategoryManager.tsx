'use client'

import { useState } from 'react'

interface CategoryConfig {
  fiscalYears: string[]
  subCategories: string[]
}

interface CategoryManagerProps {
  categories: Record<string, CategoryConfig>
  onSave: (categories: Record<string, CategoryConfig>) => void
  onCancel: () => void
  loading?: boolean
}

export default function CategoryManager({ categories, onSave, onCancel, loading = false }: CategoryManagerProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [categoryData, setCategoryData] = useState(categories)
  const [errors, setErrors] = useState<{ name?: string }>({})

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim()
    if (!trimmed) {
      setErrors({ name: 'Category name is required' })
      return
    }
    if (categoryData[trimmed]) {
      setErrors({ name: 'Category already exists' })
      return
    }
    setCategoryData({ ...categoryData, [trimmed]: { fiscalYears: [], subCategories: [] } })
    setNewCategoryName('')
    setErrors({})
  }

  const handleDeleteCategory = (name: string) => {
    const copy = { ...categoryData }
    delete copy[name]
    setCategoryData(copy)
  }

  const handleAddFiscalYear = (category: string) => {
    const year = prompt('Enter fiscal year (e.g., FY 2025-26):')
    if (!year) return
    const current = categoryData[category]
    if (current.fiscalYears.includes(year)) {
      alert('Fiscal year already exists')
      return
    }
    setCategoryData({
      ...categoryData,
      [category]: { ...current, fiscalYears: [...current.fiscalYears, year] },
    })
  }

  const handleDeleteFiscalYear = (category: string, year: string) => {
    const current = categoryData[category]
    setCategoryData({
      ...categoryData,
      [category]: { ...current, fiscalYears: current.fiscalYears.filter((y) => y !== year) },
    })
  }

  const handleAddSubCategory = (category: string) => {
    const sub = prompt('Enter sub-category name:')
    if (!sub) return
    const current = categoryData[category]
    if (current.subCategories.includes(sub)) {
      alert('Sub-category already exists')
      return
    }
    setCategoryData({
      ...categoryData,
      [category]: { ...current, subCategories: [...current.subCategories, sub] },
    })
  }

  const handleDeleteSubCategory = (category: string, sub: string) => {
    const current = categoryData[category]
    setCategoryData({
      ...categoryData,
      [category]: { ...current, subCategories: current.subCategories.filter((s) => s !== sub) },
    })
  }

  return (
    <div className="space-y-5">
      {/* Add new category */}
      <div className="cut-sm bg-paper-2 p-4">
        <label htmlFor="new-category" className="label block mb-2">Add new category</label>
        <div className="flex gap-2">
          <input
            id="new-category"
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Enter category name"
            onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            className="field flex-1"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            className="key key--primary"
          >
            Add
          </button>
        </div>
        {errors.name && <p role="alert" className="text-danger text-xs mt-1.5">{errors.name}</p>}
      </div>

      {/* Existing categories */}
      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
        {Object.entries(categoryData).map(([name, config]) => (
          <div key={name} className="cut bg-paper overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-paper-2 border-b border-rule">
              <div className="flex-1 min-w-0">
                <h5 className="text-sm font-display font-medium text-ink truncate">{name}</h5>
                <p className="meta mt-0.5">
                  {config.fiscalYears.length} fiscal year{config.fiscalYears.length !== 1 ? 's' : ''}, {config.subCategories.length} sub-categor{config.subCategories.length !== 1 ? 'ies' : 'y'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteCategory(name)}
                className="key key--sm key--icon key--ghost"
                title="Delete category"
                aria-label={`Delete category ${name}`}
              >
                <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            </div>

            <div className="px-4 py-3 space-y-3">
              {/* Fiscal Years */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="label">Fiscal years</span>
                  <button
                    type="button"
                    onClick={() => handleAddFiscalYear(name)}
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Add year
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {config.fiscalYears.length === 0 ? (
                    <span className="text-xs text-muted">No fiscal years</span>
                  ) : (
                    config.fiscalYears.map((year) => (
                      <span
                        key={year}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium cut-sm bg-accent-wash text-accent border-accent/40"
                      >
                        {year}
                        <button
                          type="button"
                          onClick={() => handleDeleteFiscalYear(name, year)}
                          className="hover:text-danger transition-colors"
                          aria-label={`Remove fiscal year ${year}`}
                        >
                          <svg className="w-3 h-3" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Sub Categories */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="label">Sub-categories</span>
                  <button
                    type="button"
                    onClick={() => handleAddSubCategory(name)}
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Add sub-category
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {config.subCategories.length === 0 ? (
                    <span className="text-xs text-muted">No sub-categories</span>
                  ) : (
                    config.subCategories.map((sub) => (
                      <span
                        key={sub}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium cut-sm bg-paper-2 text-ink-2 border-rule"
                      >
                        {sub}
                        <button
                          type="button"
                          onClick={() => handleDeleteSubCategory(name, sub)}
                          className="hover:text-danger transition-colors"
                          aria-label={`Remove sub-category ${sub}`}
                        >
                          <svg className="w-3 h-3" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-2 pt-3 border-t border-rule">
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
          onClick={() => onSave(categoryData)}
          disabled={loading}
          className="key key--primary"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" aria-hidden="true" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving…
            </>
          ) : (
            'Save Categories'
          )}
        </button>
      </div>
    </div>
  )
}
