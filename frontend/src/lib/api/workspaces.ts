import type {
  Workspace,
  WorkspaceCreate,
  WorkspaceDetails,
  WorkspaceUpdate,
} from '@/types/workspace'
import type { ArtifactType, GenerationCreateResponse } from '@/types/generation'
import { apiClient } from './client'

export async function listWorkspaces(): Promise<Workspace[]> {
  const { data } = await apiClient.get<Workspace[]>('/workspaces')
  return data
}

export async function getWorkspace(id: string): Promise<WorkspaceDetails> {
  const { data } = await apiClient.get<WorkspaceDetails>(`/workspaces/${id}`)
  return data
}

export async function createGeneration(
  workspaceId: string,
  artifactTypes: ArtifactType[],
): Promise<GenerationCreateResponse> {
  const { data } = await apiClient.post<GenerationCreateResponse>(
    `/workspaces/${workspaceId}/generations`,
    { artifact_types: artifactTypes },
  )
  return data
}

export async function createWorkspace(payload: WorkspaceCreate): Promise<Workspace> {
  const { data } = await apiClient.post<Workspace>('/workspaces', payload)
  return data
}

export async function attachDocument(workspaceId: string, file: File): Promise<void> {
  const formData = new FormData()
  formData.append('file', file)
  await apiClient.post(`/workspaces/${workspaceId}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export async function attachPageFromUrl(workspaceId: string, url: string): Promise<void> {
  await apiClient.post(`/workspaces/${workspaceId}/documents/from-url`, { url })
}

export async function updateWorkspace(
  id: string,
  payload: WorkspaceUpdate,
): Promise<Workspace> {
  const { data } = await apiClient.put<Workspace>(`/workspaces/${id}`, payload)
  return data
}

export async function deleteWorkspace(id: string): Promise<void> {
  await apiClient.delete(`/workspaces/${id}`)
}

export async function downloadDocument(
  workspaceId: string,
  documentId: string,
  filename: string,
): Promise<void> {
  const response = await apiClient.get<Blob>(
    `/workspaces/${workspaceId}/documents/${documentId}/download`,
    { responseType: 'blob' },
  )

  const rawContentType = response.headers['content-type']
  const contentType = typeof rawContentType === 'string' ? rawContentType : ''

  if (contentType.includes('application/json')) {
    const errorText = await response.data.text()
    throw new Error(errorText || 'Download failed')
  }

  const url = window.URL.createObjectURL(response.data)
  const link = window.document.createElement('a')
  link.href = url
  link.download = filename
  window.document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export async function detachDocument(workspaceId: string, documentId: string): Promise<void> {
  await apiClient.delete(`/workspaces/${workspaceId}/documents/${documentId}`)
}
