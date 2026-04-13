import { useEffect, useState } from 'react'
import { healthApi, type HealthStatus } from '../services/api'
import ErrorBanner from '../components/ErrorBanner'

type CheckState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ok'; data: HealthStatus; checkedAt: Date }
  | { kind: 'error'; message: string }

function StatusBadge({ value }: { value: string }) {
  const ok = value?.toLowerCase() === 'ok' || value?.toLowerCase() === 'healthy'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        ok ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${ok ? 'bg-green-500' : 'bg-yellow-500'}`} />
      {value ?? 'unknown'}
    </span>
  )
}

export default function StatusPage() {
  const [state, setState] = useState<CheckState>({ kind: 'idle' })

  const check = async () => {
    setState({ kind: 'loading' })
    try {
      const data = await healthApi.check()
      setState({ kind: 'ok', data, checkedAt: new Date() })
    } catch (err) {
      setState({ kind: 'error', message: (err as Error).message })
    }
  }

  useEffect(() => {
    check()
  }, [])

  return (
    <div className="space-y-6 max-w-lg">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">System Status</h1>
        <button
          onClick={check}
          disabled={state.kind === 'loading'}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <svg
            className={`h-4 w-4 ${state.kind === 'loading' ? 'animate-spin' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {state.kind === 'error' && <ErrorBanner message={state.message} onDismiss={() => setState({ kind: 'idle' })} />}

      {state.kind === 'loading' && (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        </div>
      )}

      {state.kind === 'ok' && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Backend API</span>
            <StatusBadge value={state.data.status} />
          </div>

          <div className="divide-y divide-gray-100">
            {state.data.version && (
              <div className="flex items-center justify-between px-5 py-3 text-sm">
                <span className="text-gray-500">Version</span>
                <span className="font-mono text-gray-800">{state.data.version}</span>
              </div>
            )}
            {state.data.database && (
              <div className="flex items-center justify-between px-5 py-3 text-sm">
                <span className="text-gray-500">Database</span>
                <StatusBadge value={state.data.database} />
              </div>
            )}
            {state.data.cache && (
              <div className="flex items-center justify-between px-5 py-3 text-sm">
                <span className="text-gray-500">Cache</span>
                <StatusBadge value={state.data.cache} />
              </div>
            )}
          </div>

          <div className="px-5 py-3 bg-gray-50 text-xs text-gray-400">
            Last checked: {state.checkedAt.toLocaleTimeString()}
          </div>
        </div>
      )}

      {state.kind === 'idle' && (
        <p className="text-sm text-gray-500">Click Refresh to check the backend status.</p>
      )}
    </div>
  )
}
