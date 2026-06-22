import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { workspaceKeys } from '@/lib/api/query-keys'
import { isTerminalGenerationStatus, patchGenerationStatus } from '@/lib/workspace-cache'
import type { WorkspaceRealtimeMessage } from '@/types/generation'
import type { WorkspaceDetails } from '@/types/workspace'

const RECONNECT_DELAYS_MS = [1000, 2000, 5000, 10000, 30000]

function buildWorkspaceWebSocketUrl(workspaceId: string): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'

  return `${protocol}//${window.location.host}/api/workspaces/${workspaceId}/ws`
}

export function useWorkspaceRealtime(workspaceId: string) {
  const queryClient = useQueryClient()
  const reconnectAttempt = useRef(0)

  useEffect(() => {
    if (!workspaceId) {
      return
    }

    let websocket: WebSocket | null = null
    let reconnectTimeout: number | undefined
    let unmounted = false

    const connect = () => {
      websocket = new WebSocket(buildWorkspaceWebSocketUrl(workspaceId))

      websocket.onopen = () => {
        reconnectAttempt.current = 0
      }

      websocket.onmessage = (event) => {
        const message = JSON.parse(event.data) as WorkspaceRealtimeMessage

        if (message.type !== 'generation.updated') {
          return
        }

        const { id, status } = message.payload

        const current = queryClient.getQueryData<WorkspaceDetails>(workspaceKeys.detail(workspaceId))
        const generationExists = current?.generations.some((generation) => generation.id === id)

        if (!generationExists) {
          void queryClient.refetchQueries({ queryKey: workspaceKeys.detail(workspaceId) })
          return
        }

        queryClient.setQueryData<WorkspaceDetails>(workspaceKeys.detail(workspaceId), (workspace) => {
          if (!workspace) {
            return workspace
          }

          return patchGenerationStatus(workspace, id, status)
        })

        if (isTerminalGenerationStatus(status)) {
          void queryClient.refetchQueries({ queryKey: workspaceKeys.detail(workspaceId) })
        }
      }

      websocket.onclose = () => {
        if (unmounted) {
          return
        }

        const delay =
          RECONNECT_DELAYS_MS[Math.min(reconnectAttempt.current, RECONNECT_DELAYS_MS.length - 1)]
        reconnectAttempt.current += 1
        reconnectTimeout = window.setTimeout(connect, delay)
      }
    }

    connect()

    return () => {
      unmounted = true
      window.clearTimeout(reconnectTimeout)
      websocket?.close()
    }
  }, [workspaceId, queryClient])
}
