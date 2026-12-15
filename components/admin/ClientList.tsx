'use client'

import { useState, useMemo } from 'react'

interface ClientRecord {
  id: string
  name: string
  phones: string[]
  gstNumber?: string
}

interface ClientListProps {
  clients: ClientRecord[]
  selectedClientId: string | null
  onSelect: (client: ClientRecord) => void
  onEdit: (client: ClientRecord) => void
  onDelete: (client: ClientRecord) => void
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export default function ClientList({ clients, selectedClientId, onSelect, onEdit, onDelete }: ClientListProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredClients = useMemo(() => {
    if (!searchQuery.trim()) return clients

    const query = searchQuery.toLowerCase()
    return clients.filter(client =>
      client.name.toLowerCase().includes(query) ||
      client.phones.some(p => p.includes(query)) ||
      client.gstNumber?.toLowerCase().includes(query)
    )
  }, [clients, searchQuery])

  if (clients.length === 0) {
    return (
      <div className="text-center py-12 px-4">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center cut-sm bg-graphite-2" aria-hidden="true">
          <svg className="h-6 w-6 text-graphite-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
        </div>
        <p className="text-graphite-muted text-sm">No clients yet</p>
        <p className="text-graphite-muted/70 text-xs mt-1">Add your first client to get started</p>
      </div>
    )
  }

  return (
    <>
      <div className="px-3 py-2">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clients…"
            aria-label="Search clients"
            className="w-full min-h-9 pl-8 pr-8 py-1.5 cut-sm bg-graphite-2 border-graphite-2 text-sm text-graphite-ink placeholder:text-graphite-muted/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-accent-2"
            style={{ color: 'var(--color-graphite-ink)' }}
          />
          <svg className="w-4 h-4 text-graphite-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center hover:bg-graphite rounded text-graphite-muted hover:text-graphite-ink transition-colors"
            >
              <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {filteredClients.length === 0 ? (
        <div className="text-center py-10 px-4">
          <svg className="w-10 h-10 text-graphite-muted/50 mx-auto mb-3" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <p className="text-graphite-muted text-sm">No clients found</p>
          <p className="text-graphite-muted/70 text-xs mt-1">Try a different search term</p>
        </div>
      ) : (
        <div className="space-y-0.5 px-1 pb-2">
          {filteredClients.map((client) => {
            const isSelected = selectedClientId === client.id
            return (
              <div key={client.id} className="group relative">
                <button
                  type="button"
                  onClick={() => onSelect(client)}
                  className={`w-full text-left pl-2.5 pr-16 py-2 flex items-center gap-2.5 cut-sm border transition-colors ${
                    isSelected
                      ? 'bg-graphite-2 border-accent'
                      : 'bg-transparent border-transparent hover:bg-graphite-2 hover:border-graphite-2'
                  }`}
                >
                  <div className={`w-9 h-9 flex-shrink-0 flex items-center justify-center cut-sm ${isSelected ? 'bg-accent text-accent-ink' : 'bg-graphite-2 text-graphite-ink'}`} aria-hidden="true">
                    <span className="text-xs font-medium">{getInitials(client.name)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-medium truncate ${isSelected ? 'text-accent-2' : 'text-graphite-ink'}`}>
                      {client.name}
                    </div>
                    <div className="text-xs text-graphite-muted font-mono truncate mt-0.5">
                      {client.phones[0]}
                      {client.phones.length > 1 && (
                        <span className="ml-2 text-graphite-muted">+{client.phones.length - 1}</span>
                      )}
                    </div>
                    {client.gstNumber && (
                      <div className="text-xs text-graphite-muted/80 font-mono truncate mt-0.5">
                        GST {client.gstNumber}
                      </div>
                    )}
                  </div>
                </button>
                <div className="absolute right-0.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onEdit(client) }}
                    onKeyDown={(e) => e.key === 'Enter' && onEdit(client)}
                    className="hit w-8 h-8 flex items-center justify-center rounded hover:bg-graphite text-graphite-muted hover:text-accent-2 transition-colors"
                    title="Edit client"
                    aria-label="Edit client"
                  >
                    <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDelete(client) }}
                    onKeyDown={(e) => e.key === 'Enter' && onDelete(client)}
                    className="hit w-8 h-8 flex items-center justify-center rounded hover:bg-graphite text-graphite-muted hover:text-danger transition-colors"
                    title="Delete client"
                    aria-label="Delete client"
                  >
                    <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
