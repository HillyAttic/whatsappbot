'use client'

import { useState, FormEvent } from 'react'
import { normalizePhone } from '@/lib/phone'

interface ClientRecord {
  id: string
  name: string
  phones: string[]
  gstNumber?: string
}

interface ClientFormProps {
  initial?: ClientRecord
  onSubmit: (data: { name: string; phones: string[]; gstNumber?: string }) => void
  onCancel: () => void
  loading?: boolean
}

export default function ClientForm({ initial, onSubmit, onCancel, loading = false }: ClientFormProps) {
  const [name, setName] = useState(initial?.name || '')
  const [phones, setPhones] = useState<string[]>(initial?.phones || [''])
  const [gstNumber, setGstNumber] = useState(initial?.gstNumber || '')
  const [errors, setErrors] = useState<{ name?: string; phones?: string[]; gstNumber?: string }>({})

  const handlePhoneChange = (index: number, value: string) => {
    let processedValue = value.trim()

    // Strip leading + if present
    if (processedValue.startsWith('+')) {
      processedValue = processedValue.substring(1)
    }

    // If user enters exactly 10 digits without 91, auto-add it
    if (/^\d{10}$/.test(processedValue)) {
      processedValue = '91' + processedValue
    }

    const newPhones = [...phones]
    newPhones[index] = processedValue
    setPhones(newPhones)
  }

  const addPhoneField = () => {
    if (phones.length < 5) {
      setPhones([...phones, ''])
    }
  }

  const removePhoneField = (index: number) => {
    if (phones.length > 1) {
      const newPhones = phones.filter((_, i) => i !== index)
      setPhones(newPhones)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const newErrors: { name?: string; phones?: string[]; gstNumber?: string } = {}

    if (!name.trim()) {
      newErrors.name = 'Name is required.'
    }

    // Filter out empty phone fields
    const filledPhones = phones.filter(p => p.trim())

    if (filledPhones.length === 0) {
      newErrors.phones = ['At least one phone number is required']
    } else {
      const phoneErrors: string[] = []
      const seenPhones = new Set<string>()

      filledPhones.forEach((phone, index) => {
        let trimmed = phone.trim()

        // Strip leading + for validation
        if (trimmed.startsWith('+')) {
          trimmed = trimmed.substring(1)
        }

        if (!trimmed.startsWith('91')) {
          phoneErrors[index] = 'Phone number must include country code (start with 91)'
        } else if (trimmed.length !== 12) {
          phoneErrors[index] = 'Phone number must be exactly 12 digits (91 + 10 digits)'
        } else if (seenPhones.has(trimmed)) {
          phoneErrors[index] = 'This phone number is already added'
        } else {
          seenPhones.add(trimmed)
        }
      })

      if (phoneErrors.length > 0) {
        newErrors.phones = phoneErrors
      }
    }

    // Validate GST number if provided
    if (gstNumber.trim()) {
      const gstPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
      if (gstNumber.trim().length !== 15) {
        newErrors.gstNumber = 'GST number must be exactly 15 characters'
      } else if (!gstPattern.test(gstNumber.trim().toUpperCase())) {
        newErrors.gstNumber = 'Invalid GST format (e.g., 22AAAAA0000A1Z5)'
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const normalizedPhones = filledPhones.map(p => normalizePhone(p))
    onSubmit({
      name: name.trim(),
      phones: normalizedPhones,
      gstNumber: gstNumber.trim().toUpperCase() || undefined
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="client-name" className="label block mb-1.5">Full Name</label>
        <input
          type="text"
          id="client-name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter client name"
          aria-invalid={errors.name ? 'true' : undefined}
          aria-describedby={errors.name ? 'client-name-error' : undefined}
          className="field"
        />
        <p id="client-name-error" role="alert" className="min-h-[1lh] mt-1 text-xs text-danger">
          {errors.name && errors.name}
        </p>
      </div>

      <div>
        <label htmlFor="client-phone-0" className="label block mb-1.5">Phone Numbers</label>
        <div className="space-y-2">
          {phones.map((phone, index) => (
            <div key={index} className="flex gap-2">
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  id={`client-phone-${index}`}
                  inputMode="tel"
                  aria-label={`Phone number ${index + 1}`}
                  value={phone}
                  onChange={(e) => handlePhoneChange(index, e.target.value)}
                  placeholder="919823860000 or 9823860000"
                  className="field font-mono"
                  aria-invalid={errors.phones?.[index] ? 'true' : undefined}
                />
                {errors.phones?.[index] && errors.phones[index] !== 'At least one phone number is required' && (
                  <p className="mt-1 text-xs text-danger">{errors.phones[index]}</p>
                )}
              </div>
              {phones.length > 1 && (
                <button
                  type="button"
                  onClick={() => removePhoneField(index)}
                  className="key key--sm key--icon"
                  title="Remove phone number"
                  aria-label={`Remove phone number ${index + 1}`}
                >
                  <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
        {phones.length < 5 && (
          <button
            type="button"
            onClick={addPhoneField}
            className="key key--sm mt-2"
          >
            <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Phone Number
          </button>
        )}
        {errors.phones?.[0] && typeof errors.phones[0] === 'string' && errors.phones[0] === 'At least one phone number is required' && (
          <p className="mt-1 text-xs text-danger" role="alert">{errors.phones[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="client-gst" className="label block mb-1.5">GST Number (Optional)</label>
        <input
          type="text"
          id="client-gst"
          name="gstNumber"
          value={gstNumber}
          onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
          placeholder="22AAAAA0000A1Z5"
          maxLength={15}
          aria-invalid={errors.gstNumber ? 'true' : undefined}
          aria-describedby="client-gst-help"
          className="field font-mono uppercase"
        />
        <p id="client-gst-help" className="min-h-[1lh] mt-1 text-xs text-muted">
          {errors.gstNumber ? <span className="text-danger">{errors.gstNumber}</span> : 'Format: 2-digit state, 10-char PAN, entity, Z, check digit'}
        </p>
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
          type="submit"
          disabled={loading}
          className="key key--primary"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" aria-hidden="true" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {initial ? 'Updating…' : 'Creating…'}
            </>
          ) : (
            initial ? 'Update' : 'Create'
          )}
        </button>
      </div>
    </form>
  )
}
