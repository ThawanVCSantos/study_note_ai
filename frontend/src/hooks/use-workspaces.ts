import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { transferItemSeen } from '@/hooks/use-item-entrance'
import {
  attachDocument,
  attachPageFromUrl,
  createGeneration,
  createWorkspace,
  deleteWorkspace,
  detachDocument,
  downloadDocument,
  getWorkspace,
  listWorkspaces,
  updateWorkspace,
} from '@/lib/api/workspaces'
import { workspaceKeys } from '@/lib/api/query-keys'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  appendOptimisticGeneration,
  createOptimisticGeneration,
  reconcileOptimisticGeneration,
} from '@/lib/workspace-cache'
import type { ArtifactType } from '@/types/generation'
import type { Document, WorkspaceCreate, WorkspaceDetails, WorkspaceUpdate } from '@/types/workspace'

export function useWorkspaces() {
  return useQuery({
    queryKey: workspaceKeys.all,
    queryFn: listWorkspaces,
  })
}

export function useWorkspace(id: string) {
  return useQuery({
    queryKey: workspaceKeys.detail(id),
    queryFn: () => getWorkspace(id),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  })
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: (payload: WorkspaceCreate) => createWorkspace(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all })
      toast.success(t('workspaces.createSuccess'))
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, t('workspaces.createError'), t))
    },
  })
}

export function useAttachDocument(workspaceId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: (file: File) => attachDocument(workspaceId, file),
    onSuccess: async (_data, file) => {
      await queryClient.refetchQueries({ queryKey: workspaceKeys.detail(workspaceId) })
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all })
      toast.success(t('sources.uploadSuccess', { fileName: file.name }))
    },
    onError: (error, file) => {
      toast.error(getApiErrorMessage(error, t('sources.uploadError', { fileName: file.name }), t))
    },
  })
}

export function useAttachPageFromUrl(workspaceId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: (url: string) => attachPageFromUrl(workspaceId, url),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: workspaceKeys.detail(workspaceId) })
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all })
      toast.success(t('sources.pageSuccess'))
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, t('sources.pageError'), t))
    },
  })
}

export function useDownloadDocument(workspaceId: string) {
  const { t } = useTranslation()

  return useMutation({
    mutationFn: ({ documentId, filename }: { documentId: string; filename: string }) =>
      downloadDocument(workspaceId, documentId, filename),
    onSuccess: (_data, variables) => {
      toast.success(t('sources.downloadSuccess', { fileName: variables.filename }))
    },
    onError: (error, variables) => {
      toast.error(
        getApiErrorMessage(error, t('sources.downloadError', { fileName: variables.filename }), t),
      )
    },
  })
}

export function useDetachDocument(workspaceId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: (document: Document) => detachDocument(workspaceId, document.id),
    onSuccess: async (_data, document) => {
      await queryClient.refetchQueries({ queryKey: workspaceKeys.detail(workspaceId) })
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all })
      toast.success(t('sources.detachSuccess', { fileName: document.original_name }))
    },
    onError: (error, document) => {
      toast.error(
        getApiErrorMessage(error, t('sources.detachError', { fileName: document.original_name }), t),
      )
    },
  })
}

export function useCreateGeneration(workspaceId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: (artifactType: ArtifactType) => createGeneration(workspaceId, [artifactType]),
    onMutate: async (artifactType) => {
      await queryClient.cancelQueries({ queryKey: workspaceKeys.detail(workspaceId) })

      const previous = queryClient.getQueryData<WorkspaceDetails>(workspaceKeys.detail(workspaceId))

      if (!previous || previous.documents.length === 0) {
        return { previous, skipOptimistic: true }
      }

      const { generation, event, optimisticId, optimisticEventId } = createOptimisticGeneration(
        artifactType,
        previous.documents,
      )

      queryClient.setQueryData(
        workspaceKeys.detail(workspaceId),
        appendOptimisticGeneration(previous, generation, event),
      )

      return { previous, optimisticId, optimisticEventId }
    },
    onSuccess: (data, artifactType, context) => {
      if (context?.optimisticId) {
        transferItemSeen(`${workspaceId}:generations`, context.optimisticId, data.id)

        queryClient.setQueryData<WorkspaceDetails>(workspaceKeys.detail(workspaceId), (workspace) => {
          if (!workspace) {
            return workspace
          }

          return reconcileOptimisticGeneration(
            workspace,
            context.optimisticId,
            data.id,
            data.status,
          )
        })
      }

      toast.success(
        t('generations.createSuccess', {
          type: t(`generations.artifactTypes.${artifactType}`),
        }),
      )
    },
    onError: (error, _artifactType, context) => {
      if (context?.previous) {
        queryClient.setQueryData(workspaceKeys.detail(workspaceId), context.previous)
      }
      toast.error(getApiErrorMessage(error, t('generations.createError'), t))
    },
  })
}

export function useUpdateWorkspace() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: ({ id, ...payload }: WorkspaceUpdate & { id: string }) =>
      updateWorkspace(id, payload),
    onSuccess: (workspace) => {
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all })
      queryClient.invalidateQueries({ queryKey: workspaceKeys.detail(workspace.id) })
      toast.success(t('workspaces.renameSuccess'))
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, t('workspaces.renameError'), t))
    },
  })
}

export function useDeleteWorkspace() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: (id: string) => deleteWorkspace(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all })
      queryClient.removeQueries({ queryKey: workspaceKeys.detail(id) })
      toast.success(t('workspaces.deleteSuccess'))
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, t('workspaces.deleteError'), t))
    },
  })
}
