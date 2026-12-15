'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import * as XLSX from 'xlsx'

type Tab = 'chat' | 'clients'

interface ChatAccessRow {
  sessionId: string
  phone: string
  clientName: string
  date: string
  time: string
  timeTaken: string
  durationMs: number
  documentAccessed: string
  documentAccessCount: number
  status: string
  startedAt: string
  endedAt?: string
}

interface ClientSummaryRow {
  clientId: string
  clientName: string
  phoneCount: number
  phones: string[]
  gstNumber?: string
  categoryCount: number
  categories: string[]
  documentCount: number
  createdAt?: string
}

export default function ReportsPage() {
  const { getToken, signOut } = useAuth()
  const [tab, setTab] = useState<Tab>('clients')
  const [chatRows, setChatRows] = useState<ChatAccessRow[]>([])
  const [clientRows, setClientRows] = useState<ClientSummaryRow[]>([])
  const [loadingChat, setLoadingChat] = useState(false)
  const [loadingClients, setLoadingClients] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [datePreset, setDatePreset] = useState<'all' | 'today' | 'yesterday' | '7days' | 'month' | 'custom'>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [searchField, setSearchField] = useState<'all' | 'phone' | 'clientName' | 'documentAccessed' | 'status'>('all')
  const [colFilters, setColFilters] = useState({ phone: '', clientName: '', date: '', documentAccessed: '', status: '' })
  const [sidebarOpen, setSidebarOpen] = useState(false)
  useEffect(() => { setSidebarOpen(false) }, [tab])

  const headers = () => ({ Authorization: 'Bearer ' + getToken() })

  async function loadChat() {
    try {
      setLoadingChat(true)
      setError(null)
      const res = await fetch('/api/admin/reports/chat-access', { headers: headers() })
      if (!res.ok) throw new Error('Failed to load chat access report')
      const data = await res.json()
      setChatRows(Array.isArray(data.rows) ? data.rows : [])
    } catch (e) {
      console.error(e)
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoadingChat(false)
    }
  }

  async function loadClients() {
    try {
      setLoadingClients(true)
      setError(null)
      const res = await fetch('/api/admin/reports/clients-summary', { headers: headers() })
      if (!res.ok) throw new Error('Failed to load clients summary')
      const data = await res.json()
      setClientRows(Array.isArray(data.rows) ? data.rows : [])
    } catch (e) {
      console.error(e)
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoadingClients(false)
    }
  }

  useEffect(() => {
    loadClients()
    loadChat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Filtering
  const filteredChat = useMemo(() => {
    let rows = chatRows

    // 1. Date preset filter
    if (datePreset !== 'all' && datePreset !== 'custom') {
      const now = new Date()
      const todayStr = now.toISOString().slice(0, 10)
      let startStr = ''
      let endStr = todayStr

      if (datePreset === 'today') {
        startStr = todayStr
      } else if (datePreset === 'yesterday') {
        const yesterday = new Date(now)
        yesterday.setDate(yesterday.getDate() - 1)
        startStr = endStr = yesterday.toISOString().slice(0, 10)
      } else if (datePreset === '7days') {
        const weekAgo = new Date(now)
        weekAgo.setDate(weekAgo.getDate() - 7)
        startStr = weekAgo.toISOString().slice(0, 10)
      } else if (datePreset === 'month') {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        startStr = monthStart.toISOString().slice(0, 10)
      }

      rows = rows.filter((r) => r.date >= startStr && r.date <= endStr)
    } else if (datePreset === 'custom' && (dateFrom || dateTo)) {
      rows = rows.filter((r) => {
        if (dateFrom && r.date < dateFrom) return false
        if (dateTo && r.date > dateTo) return false
        return true
      })
    }

    // 2. Search field filter
    const q = search.trim().toLowerCase()
    if (q) {
      if (searchField === 'all') {
        rows = rows.filter(
          (r) =>
            r.phone.includes(q) ||
            r.clientName.toLowerCase().includes(q) ||
            r.documentAccessed.toLowerCase().includes(q) ||
            r.status.toLowerCase().includes(q)
        )
      } else {
        rows = rows.filter((r) => {
          const val = r[searchField]
          return typeof val === 'string' ? val.toLowerCase().includes(q) : false
        })
      }
    }

    // 3. Per-column filters
    if (colFilters.phone) {
      const q2 = colFilters.phone.toLowerCase()
      rows = rows.filter((r) => r.phone.toLowerCase().includes(q2))
    }
    if (colFilters.clientName) {
      const q2 = colFilters.clientName.toLowerCase()
      rows = rows.filter((r) => r.clientName.toLowerCase().includes(q2))
    }
    if (colFilters.date) {
      const q2 = colFilters.date.toLowerCase()
      rows = rows.filter((r) => r.date.toLowerCase().includes(q2))
    }
    if (colFilters.documentAccessed) {
      const q2 = colFilters.documentAccessed.toLowerCase()
      rows = rows.filter((r) => r.documentAccessed.toLowerCase().includes(q2))
    }
    if (colFilters.status) {
      const q2 = colFilters.status.toLowerCase()
      rows = rows.filter((r) => r.status.toLowerCase().includes(q2))
    }

    return rows
  }, [chatRows, search, searchField, datePreset, dateFrom, dateTo, colFilters])

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return clientRows
    return clientRows.filter(
      (r) =>
        r.clientName.toLowerCase().includes(q) ||
        r.phones.some((p) => p.includes(q)) ||
        (r.gstNumber || '').toLowerCase().includes(q) ||
        r.categories.some((c) => c.toLowerCase().includes(q))
    )
  }, [clientRows, search])

  // Export chat access to Excel
  function exportChatToExcel() {
    const data = filteredChat.length > 0 ? filteredChat : chatRows
    if (data.length === 0) return

    const exportData = data.map((r) => ({
      'User No': r.phone,
      'Client Name': r.clientName,
      Date: r.date,
      Time: r.time,
      'Time Taken': r.timeTaken,
      'Doc Report Accessed': r.documentAccessed,
      '# Docs': r.documentAccessCount,
      Status: r.status,
    }))

    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Chat Access')
    XLSX.writeFile(wb, `chat-access-report-${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  // Aggregate totals
  const totals = useMemo(() => {
    const totalPhonesMapped = clientRows.reduce((sum, r) => sum + r.phoneCount, 0)
    const totalDocs = clientRows.reduce((sum, r) => sum + r.documentCount, 0)
    const totalChats = chatRows.length
    return { totalPhonesMapped, totalDocs, totalChats }
  }, [clientRows, chatRows])

  return (
    <div className="h-dvh flex overflow-hidden bg-paper relative">
      {/* Mobile top bar (below lg) */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-2 px-4 py-3 bg-graphite text-graphite-ink border-b border-graphite-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center cut-sm bg-graphite-2 text-accent-2" aria-hidden="true">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
            </svg>
          </div>
          <span className="text-sm font-display font-medium truncate">{tab === 'clients' ? 'Client Summary' : 'Chat Access'}</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          className="key key--sm key--icon"
          aria-label={sidebarOpen ? 'Close reports menu' : 'Open reports menu'}
          aria-expanded={sidebarOpen}
          title="Reports"
        >
          <svg className="h-4 w-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {sidebarOpen ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Sidebar — same graphite shell as /admin; drawer under lg */}
      <aside className={`${sidebarOpen ? 'flex' : 'hidden'} lg:flex flex-col w-72 max-w-[85vw] absolute lg:relative inset-y-0 left-0 z-20 lg:z-10 shadow-card lg:shadow-none flex-shrink-0 bg-graphite text-graphite-ink border-r border-graphite-2`}>
        <div className="px-5 py-4 border-b border-graphite-2">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center cut-sm bg-graphite-2" aria-hidden="true">
              <svg className="h-5 w-5 text-accent-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
              </svg>
            </div>
            <div>
              <h1 className="text-graphite-ink text-base font-display font-semibold tracking-[-0.028em] leading-none">JPCO</h1>
              <p className="text-graphite-muted text-xs mt-1">Reports</p>
            </div>
          </div>
        </div>

        <nav className="px-3 pt-3 pb-2 border-b border-graphite-2">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3 py-2.5 cut-sm hover:bg-graphite-2 transition-colors group"
          >
            <span className="flex h-7 w-7 items-center justify-center cut-sm bg-graphite-2 text-graphite-ink" aria-hidden="true">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </span>
            <span className="flex-1">
              <span className="block text-graphite-ink text-sm font-display font-medium leading-none">Back to clients</span>
              <span className="block text-graphite-muted text-xs mt-1">Manage documents</span>
            </span>
          </Link>
        </nav>

        {/* Tab switcher */}
        <div className="px-3 pt-3 pb-2 flex flex-col gap-1">
          <p className="text-graphite-muted text-xs px-2 pb-1">Reports</p>
          <button
            type="button"
            onClick={() => setTab('clients')}
            aria-current={tab === 'clients' ? 'page' : undefined}
            className={`text-left flex items-center gap-3 px-3 py-2.5 cut-sm border transition-colors ${
              tab === 'clients'
                ? 'bg-graphite-2 border-accent text-graphite-ink'
                : 'bg-transparent border-transparent hover:bg-graphite-2 text-graphite-ink'
            }`}
          >
            <span className={`w-1 h-7 rounded-full ${tab === 'clients' ? 'bg-accent-2' : 'bg-graphite-2'}`} aria-hidden="true" />
            <div>
              <p className="text-sm font-display font-medium leading-none">Client Summary</p>
              <p className="text-xs text-graphite-muted mt-1">
                {loadingClients ? 'Loading…' : `${clientRows.length} clients`}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setTab('chat')}
            aria-current={tab === 'chat' ? 'page' : undefined}
            className={`text-left flex items-center gap-3 px-3 py-2.5 cut-sm border transition-colors ${
              tab === 'chat'
                ? 'bg-graphite-2 border-accent text-graphite-ink'
                : 'bg-transparent border-transparent hover:bg-graphite-2 text-graphite-ink'
            }`}
          >
            <span className={`w-1 h-7 rounded-full ${tab === 'chat' ? 'bg-accent-2' : 'bg-graphite-2'}`} aria-hidden="true" />
            <div>
              <p className="text-sm font-display font-medium leading-none">Chat Access</p>
              <p className="text-xs text-graphite-muted mt-1">
                {loadingChat ? 'Loading…' : `${chatRows.length} sessions`}
              </p>
            </div>
          </button>
        </div>

        <div className="mt-auto px-5 py-4 border-t border-graphite-2">
          <button
            type="button"
            onClick={signOut}
            className="key key--sm key--ghost w-full"
            style={{ color: 'var(--color-graphite-muted)' }}
          >
            <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <main className="flex-1 flex flex-col min-h-0 min-w-0 z-10 pt-[57px] lg:pt-0">
        {/* Header */}
        <div className="bg-paper border-b border-rule">
          <div className="px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-xl text-ink leading-none">
                {tab === 'clients' ? 'Client Summary' : 'Chat Access Monitor'}
              </h2>
              <p className="text-muted text-sm mt-2">
                {tab === 'clients'
                  ? 'Consolidated view of every client, mapped phone numbers, and document counts.'
                  : 'Every chat the bot has handled, how long it took, and which documents were accessed.'}
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="text-right">
                <p className="text-xs text-muted">Totals</p>
                <p className="num text-ink text-sm mt-0.5">
                  {totals.totalChats} chats, {clientRows.length} clients, {totals.totalDocs} docs
                </p>
              </div>
              {tab === 'chat' && (
                <button
                  type="button"
                  onClick={exportChatToExcel}
                  className="key"
                  title="Export to Excel"
                >
                  <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  Export
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (tab === 'chat') loadChat()
                  else loadClients()
                }}
                className="key key--primary key--icon"
                title="Refresh"
                aria-label="Refresh report"
              >
                <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-4 sm:px-8 py-4 border-b border-rule bg-paper-2 space-y-3">
          {/* Date filter row — chat tab only */}
          {tab === 'chat' && (
            <div className="flex items-center gap-3 flex-wrap">
              <span className="label">Date</span>
              <div className="flex items-center cut-sm bg-paper border-rule overflow-x-auto max-w-full" role="group" aria-label="Date range">
                {([
                  ['all', 'All'],
                  ['today', 'Today'],
                  ['yesterday', 'Yesterday'],
                  ['7days', 'Last 7 Days'],
                  ['month', 'This Month'],
                  ['custom', 'Custom'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDatePreset(key)}
                    aria-pressed={datePreset === key}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors border-r border-rule last:border-r-0 ${
                      datePreset === key
                        ? 'bg-accent text-accent-ink'
                        : 'text-ink-2 hover:bg-paper-2'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {datePreset === 'custom' && (
                <div className="flex items-center gap-2">
                  <label htmlFor="date-from" className="visually-hidden">From date</label>
                  <input
                    id="date-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="field font-mono w-auto"
                  />
                  <span className="text-muted text-xs">to</span>
                  <label htmlFor="date-to" className="visually-hidden">To date</label>
                  <input
                    id="date-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="field font-mono w-auto"
                  />
                </div>
              )}
            </div>
          )}

          {/* Search row */}
          <div className="flex flex-wrap items-center gap-3">
            {tab === 'chat' && (
              <select
                value={searchField}
                onChange={(e) => setSearchField(e.target.value as typeof searchField)}
                aria-label="Search field"
                className="field font-mono w-auto"
              >
                <option value="all">All Fields</option>
                <option value="phone">Phone</option>
                <option value="clientName">Client Name</option>
                <option value="documentAccessed">Document</option>
                <option value="status">Status</option>
              </select>
            )}
            <div className="flex-1 relative min-w-0">
              <label htmlFor="report-search" className="visually-hidden">Search</label>
              <input
                id="report-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tab === 'clients' ? 'Search by client, phone, GST, category…' : 'Search by phone, client, document…'}
                className="field pr-9"
              />
              <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            {tab === 'chat' && (search || datePreset !== 'all' || Object.values(colFilters).some(Boolean)) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setDatePreset('all')
                  setDateFrom('')
                  setDateTo('')
                  setSearchField('all')
                  setColFilters({ phone: '', clientName: '', date: '', documentAccessed: '', status: '' })
                }}
                className="key key--ghost"
              >
                Clear all
              </button>
            )}
            {error && (
              <p role="alert" className="text-danger text-xs font-medium">{error}</p>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
          {tab === 'clients' ? (
            <ClientsSummaryTable rows={filteredClients} loading={loadingClients} />
          ) : (
            <ChatAccessTable
              rows={filteredChat}
              loading={loadingChat}
              colFilters={colFilters}
              setColFilters={setColFilters}
            />
          )}
        </div>
      </main>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Client Summary Table (Report #2)
// ---------------------------------------------------------------------------
function ClientsSummaryTable({ rows, loading }: { rows: ClientSummaryRow[]; loading: boolean }) {
  if (loading && rows.length === 0) {
    return <TableSkeleton rows={6} cols={6} />
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title="No clients yet"
        body="Add a client and upload documents to populate this report."
      />
    )
  }

  return (
    <>
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="text-left border-b border-rule-2">
            <Th>Client name</Th>
            <Th>Phone numbers mapped</Th>
            <Th align="right">Numbers</Th>
            <Th align="right">Categories</Th>
            <Th align="right">Documents</Th>
            <Th>Categories used</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.clientId}
              className="border-b border-rule last:border-0 hover:bg-paper-2 transition-colors"
            >
              <Td>
                <div>
                  <p className="font-display font-medium text-ink leading-tight">{r.clientName}</p>
                  {r.gstNumber && (
                    <p className="font-mono text-[11px] text-muted mt-0.5">GST {r.gstNumber}</p>
                  )}
                </div>
              </Td>
              <Td>
                <div className="flex flex-wrap gap-1.5">
                  {r.phones.length === 0 ? (
                    <span className="text-muted text-xs">No phone</span>
                  ) : (
                    r.phones.map((p, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center px-1.5 py-0.5 bg-paper-2 border border-rule rounded-sm text-ink font-mono text-[11px]"
                      >
                        {p}
                      </span>
                    ))
                  )}
                </div>
              </Td>
              <Td align="right">
                <CountBadge value={r.phoneCount} />
              </Td>
              <Td align="right">
                <CountBadge value={r.categoryCount} />
              </Td>
              <Td align="right">
                <CountBadge value={r.documentCount} emphasis />
              </Td>
              <Td>
                {r.categories.length === 0 ? (
                  <span className="text-muted text-xs">None</span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {r.categories.map((c, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center px-1.5 py-0.5 bg-accent-wash text-accent border border-accent/30 rounded-sm text-[11px] font-medium"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="md:hidden space-y-2.5">
      {rows.map((r) => (
        <article key={r.clientId} className="cut bg-paper p-4">
          <p className="font-display font-medium text-ink leading-tight break-words">{r.clientName}</p>
          {r.gstNumber && <p className="font-mono text-[11px] text-muted mt-1">GST {r.gstNumber}</p>}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {r.phones.length === 0 ? (
              <span className="text-muted text-xs">No phone</span>
            ) : r.phones.map((p, i) => (
              <span key={i} className="inline-flex items-center px-1.5 py-0.5 bg-paper-2 border border-rule rounded-sm text-ink font-mono text-[11px]">{p}</span>
            ))}
          </div>
          <p className="num text-xs text-ink-2 mt-3">
            {r.phoneCount} numbers, {r.categoryCount} categories, {r.documentCount} documents
          </p>
          {r.categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {r.categories.map((c, i) => (
                <span key={i} className="inline-flex items-center px-1.5 py-0.5 bg-accent-wash text-accent border border-accent/30 rounded-sm text-[11px] font-medium">{c}</span>
              ))}
            </div>
          )}
        </article>
      ))}
    </div>
    </>
  )
}

// ---------------------------------------------------------------------------
// Chat Access Table (Report #1)
// ---------------------------------------------------------------------------
function ChatAccessTable({
  rows,
  loading,
  colFilters,
  setColFilters,
}: {
  rows: ChatAccessRow[]
  loading: boolean
  colFilters: { phone: string; clientName: string; date: string; documentAccessed: string; status: string }
  setColFilters: React.Dispatch<React.SetStateAction<{ phone: string; clientName: string; date: string; documentAccessed: string; status: string }>>
}) {
  if (loading && rows.length === 0) {
    return <TableSkeleton rows={6} cols={8} />
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title="No chat sessions yet"
        body="Once users start messaging the WhatsApp bot, every visit will appear here with timing and document access details."
      />
    )
  }

  return (
    <>
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-sm border-collapse table-fixed">
        <thead>
          <tr className="text-left border-b border-rule-2">
            <Th className="w-[12%]">User no</Th>
            <Th className="w-[13%]">Client name</Th>
            <Th className="w-[10%]">Date</Th>
            <Th className="w-[8%]">Time</Th>
            <Th align="right" className="w-[11%]">Time taken</Th>
            <Th className="w-[24%]">Doc report accessed</Th>
            <Th align="right" className="w-[8%]"># Docs</Th>
            <Th className="w-[14%]">Status</Th>
          </tr>
          <tr className="border-b border-rule bg-paper-2">
            <td className="px-2 py-1.5">
              <input
                type="text"
                value={colFilters.phone}
                onChange={(e) => setColFilters((f) => ({ ...f, phone: e.target.value }))}
                placeholder="Filter…"
                aria-label="Filter by user number"
                className="field font-mono text-xs !min-h-8 !py-1 !px-2"
              />
            </td>
            <td className="px-2 py-1.5">
              <input
                type="text"
                value={colFilters.clientName}
                onChange={(e) => setColFilters((f) => ({ ...f, clientName: e.target.value }))}
                placeholder="Filter…"
                aria-label="Filter by client name"
                className="field font-mono text-xs !min-h-8 !py-1 !px-2"
              />
            </td>
            <td className="px-2 py-1.5">
              <input
                type="date"
                value={colFilters.date}
                onChange={(e) => setColFilters((f) => ({ ...f, date: e.target.value }))}
                aria-label="Filter by date"
                className="field font-mono text-xs !min-h-8 !py-1 !px-2"
              />
            </td>
            <td className="px-2 py-1.5" />
            <td className="px-2 py-1.5" />
            <td className="px-2 py-1.5">
              <input
                type="text"
                value={colFilters.documentAccessed}
                onChange={(e) => setColFilters((f) => ({ ...f, documentAccessed: e.target.value }))}
                placeholder="Filter…"
                aria-label="Filter by document"
                className="field font-mono text-xs !min-h-8 !py-1 !px-2"
              />
            </td>
            <td className="px-2 py-1.5" />
            <td className="px-2 py-1.5">
              <select
                value={colFilters.status}
                onChange={(e) => setColFilters((f) => ({ ...f, status: e.target.value }))}
                aria-label="Filter by status"
                className="field font-mono text-xs !min-h-8 !py-1 !px-2"
              >
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </td>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.sessionId}
              className="border-b border-rule last:border-0 hover:bg-paper-2 transition-colors"
            >
              <Td>
                <span className="font-mono text-ink text-xs">{r.phone}</span>
              </Td>
              <Td>
                <p className="font-display font-medium text-ink leading-tight break-words">{r.clientName}</p>
              </Td>
              <Td>
                <span className="font-mono text-ink-2 text-xs whitespace-nowrap">{r.date}</span>
              </Td>
              <Td>
                <span className="font-mono text-ink-2 text-xs whitespace-nowrap">{r.time}</span>
              </Td>
              <Td align="right">
                <span className="font-mono text-ink text-xs whitespace-nowrap">{r.timeTaken}</span>
              </Td>
              <Td>
                {r.documentAccessCount === 0 ? (
                  <span className="text-muted text-xs">No document opened</span>
                ) : (
                  <p
                    className="text-ink-2 text-xs leading-snug truncate"
                    title={r.documentAccessed}
                  >
                    {r.documentAccessed}
                  </p>
                )}
              </Td>
              <Td align="right">
                <CountBadge value={r.documentAccessCount} />
              </Td>
              <Td>
                <StatusPill status={r.status} />
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="md:hidden space-y-2.5">
      <div className="space-y-2 cut bg-paper p-3">
        <label htmlFor="chat-filter-phone-phone" className="visually-hidden">Filter by user number</label>
        <input id="chat-filter-phone-phone" type="text" value={colFilters.phone} onChange={(e) => setColFilters((f) => ({ ...f, phone: e.target.value }))} placeholder="Filter by user number…" className="field font-mono text-xs" />
        <label htmlFor="chat-filter-client-phone" className="visually-hidden">Filter by client name</label>
        <input id="chat-filter-client-phone" type="text" value={colFilters.clientName} onChange={(e) => setColFilters((f) => ({ ...f, clientName: e.target.value }))} placeholder="Filter by client name…" className="field font-mono text-xs" />
        <label htmlFor="chat-filter-doc-phone" className="visually-hidden">Filter by document</label>
        <input id="chat-filter-doc-phone" type="text" value={colFilters.documentAccessed} onChange={(e) => setColFilters((f) => ({ ...f, documentAccessed: e.target.value }))} placeholder="Filter by document…" className="field font-mono text-xs" />
        <div className="flex items-center gap-2">
          <label htmlFor="chat-filter-date-phone" className="visually-hidden">Filter by date</label>
          <input id="chat-filter-date-phone" type="date" value={colFilters.date} onChange={(e) => setColFilters((f) => ({ ...f, date: e.target.value }))} className="field font-mono text-xs flex-1 min-w-[8rem]" />
          <label htmlFor="chat-filter-status-phone" className="visually-hidden">Filter by status</label>
          <select id="chat-filter-status-phone" value={colFilters.status} onChange={(e) => setColFilters((f) => ({ ...f, status: e.target.value }))} className="field font-mono text-xs w-32">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
      {rows.map((r) => (
        <article key={r.sessionId} className="cut bg-paper p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="font-display font-medium text-ink leading-tight break-words min-w-0">{r.clientName}</p>
            <StatusPill status={r.status} />
          </div>
          <p className="font-mono text-xs text-ink mt-1.5">{r.phone}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            <div>
              <dt className="text-muted">Date and time</dt>
              <dd className="font-mono text-ink-2 mt-0.5">{r.date} {r.time}</dd>
            </div>
            <div>
              <dt className="text-muted">Time taken</dt>
              <dd className="font-mono text-ink mt-0.5">{r.timeTaken}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted">Document accessed</dt>
              <dd className="text-ink-2 mt-0.5 break-words">
                {r.documentAccessCount === 0 ? 'No document opened' : r.documentAccessed}
                {r.documentAccessCount > 1 && <span className="text-muted"> ({r.documentAccessCount} docs)</span>}
              </dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
    </>
  )
}

// ---------------------------------------------------------------------------
// Shared presentational primitives
// ---------------------------------------------------------------------------
function Th({ children, align = 'left', className = '' }: { children: React.ReactNode; align?: 'left' | 'right'; className?: string }) {
  return (
    <th
      scope="col"
      className={`px-3 py-3 label whitespace-nowrap ${align === 'right' ? 'text-right' : 'text-left'} ${className}`}
    >
      {children}
    </th>
  )
}

function Td({ children, align = 'left', className = '' }: { children: React.ReactNode; align?: 'left' | 'right'; className?: string }) {
  return (
    <td className={`px-3 py-2.5 align-top ${align === 'right' ? 'text-right' : 'text-left'} ${className}`}>
      {children}
    </td>
  )
}

function CountBadge({ value, emphasis = false }: { value: number; emphasis?: boolean }) {
  return (
    <span
      className={`num inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-sm font-mono text-xs font-medium ${
        emphasis ? 'bg-accent-wash text-accent' : 'bg-paper-2 text-ink-2'
      }`}
    >
      {value}
    </span>
  )
}

function StatusPill({ status }: { status: string }) {
  const isActive = status === 'active'
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-sm ${
        isActive
          ? 'bg-success/10 text-success'
          : 'bg-paper-2 text-ink-2'
      }`}
    >
      {isActive ? 'Active' : 'Completed'}
    </span>
  )
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="cut bg-paper p-12 text-center">
      <svg
        className="w-10 h-10 mx-auto text-muted/50 mb-3"
        aria-hidden="true"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25M9 16.5l1.5 1.5 3-3M6.75 21.75h10.5a2.25 2.25 0 002.25-2.25V4.5a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v15a2.25 2.25 0 002.25 2.25z"
        />
      </svg>
      <h3 className="font-display text-lg text-ink">{title}</h3>
      <p className="text-ink-2 text-sm mt-2 max-w-md mx-auto">{body}</p>
    </div>
  )
}

function TableSkeleton({ rows, cols }: { rows: number; cols: number }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-3 animate-pulse-soft">
          {Array.from({ length: cols }).map((__, c) => (
            <div key={c} className="flex-1 h-8 bg-paper-2 rounded-sm" />
          ))}
        </div>
      ))}
    </div>
  )
}
