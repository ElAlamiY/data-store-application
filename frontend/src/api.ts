import { useEffect, useState } from 'react'

// These types match the models in backend/app/models.py.
export interface Topic {
  name: string
  message_type: string
}

export interface RecordingFile {
  id: string
  format: string
  size_bytes: number
}

export interface Recording {
  id: string
  name: string
  project_id: string
  owner_id: string
  duration_seconds: number
  topics: Topic[]
  files: RecordingFile[]
}

type Result<T> =
  | { state: 'loading' }
  | { state: 'ready'; data: T }
  | { state: 'failed'; message: string }

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`/api${path}`, { signal })
  if (response.status === 404) throw new Error('This recording was not found.')
  if (!response.ok) throw new Error('The backend could not be reached. Is it running?')
  return response.json()
}

/** Load data from the backend and keep track of whether it has arrived. */
export function useApi<T>(path: string): Result<T> {
  const [latest, setLatest] = useState<{ path: string; result: Result<T> }>()

  useEffect(() => {
    const controller = new AbortController()
    get<T>(path, controller.signal)
      .then((data) => setLatest({ path, result: { state: 'ready', data } }))
      .catch((error: Error) => {
        if (controller.signal.aborted) return
        setLatest({ path, result: { state: 'failed', message: error.message } })
      })
    return () => controller.abort()
  }, [path])

  // Until the answer for the current path arrives, do not show the previous one.
  return latest?.path === path ? latest.result : { state: 'loading' }
}
