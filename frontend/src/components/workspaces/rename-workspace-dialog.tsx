import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUpdateWorkspace } from '@/hooks/use-workspaces'
import type { Workspace } from '@/types/workspace'

type RenameWorkspaceDialogProps = {
  workspace: Workspace | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RenameWorkspaceDialog({
  workspace,
  open,
  onOpenChange,
}: RenameWorkspaceDialogProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const updateWorkspace = useUpdateWorkspace()

  useEffect(() => {
    if (open && workspace) {
      setName(workspace.name)
    }
  }, [open, workspace])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!workspace) return

    const trimmedName = name.trim()
    if (!trimmedName || trimmedName === workspace.name) {
      onOpenChange(false)
      return
    }

    updateWorkspace.mutate(
      { id: workspace.id, name: trimmedName },
      {
        onSuccess: () => {
          onOpenChange(false)
        },
      },
    )
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setName('')
    }
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t('renameWorkspace.title')}</DialogTitle>
            <DialogDescription>{t('renameWorkspace.description')}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-2 py-4">
            <Label htmlFor="rename-workspace-name">{t('common.name')}</Label>
            <Input
              id="rename-workspace-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t('createWorkspace.namePlaceholder')}
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={!name.trim() || updateWorkspace.isPending}
            >
              {updateWorkspace.isPending ? t('common.saving') : t('common.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
