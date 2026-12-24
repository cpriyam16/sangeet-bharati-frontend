import { useEffect, useState } from 'react'

export const origin = (import.meta.env.VITE_API_ORIGIN || '').replace(/\/$/, '')

export function useCollection<T>(path: string) {
  const [data, setData] = useState<T>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch(origin + '/api/v1/' + path, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then(setData)
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [path])
  return { data, failed }
}

export function useSubmission(path: string) {
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState('')
  const [isSubmitted, setSubmitted] = useState(false)
  function clear() {
    setSubmitted(false)
    setFailure('')
  }
  async function send(form: HTMLFormElement, fields: object) {
    if (pending) return false
    clear()
    setPending(true)
    try {
      const response = await fetch(origin + '/api/v1/' + path, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, website: new FormData(form).get('website') }),
      })
      if (response.status === 429) {
        setFailure('Too many attempts. Please wait a minute and try again.')
        return false
      }
      const body = await response.json()
      if (response.status === 422) {
        setFailure(Object.values(body.errors ?? {}).flat().join(' ') || 'Please check your details.')
        return false
      }
      if (!response.ok || !body.received) throw new Error()
      setSubmitted(true)
      return true
    } catch {
      setFailure('Unable to send your request. Please try again.')
      return false
    } finally {
      setPending(false)
    }
  }
  return { send, clear, pending, failure, isSubmitted }
}
