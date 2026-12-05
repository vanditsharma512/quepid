import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/context/ToastContext'

/**
 * Wraps a service call as a mutation with consistent feedback:
 * pending state (prevents double submits), success toast, actionable error toast,
 * and cache invalidation so every view reconciles with the server.
 */
export function useAction(mutationFn, { success, error, onSuccess, silent = false } = {}) {
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn,
    onSuccess: (data, vars) => {
      qc.invalidateQueries()
      const msg = typeof success === 'function' ? success(data, vars) : success
      if (msg && !silent) toast.success(msg)
      onSuccess?.(data, vars)
    },
    onError: (err) => {
      toast.error(error || err?.message || 'Something went wrong. Please try again.')
    },
  })
}
