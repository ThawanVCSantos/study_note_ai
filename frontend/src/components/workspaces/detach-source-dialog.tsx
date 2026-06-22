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
import type { Document } from '@/types/workspace'

type DetachSourceDialogProps = {
  document: Document | null
  open: boolean
  isPending?: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function DetachSourceDialog({
  document,
  open,
  isPending = false,
  onOpenChange,
  onConfirm,
}: DetachSourceDialogProps) {
  const { t } = useTranslation()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('detachSource.title')}</DialogTitle>
          <DialogDescription>
            {t('detachSource.description', { name: document?.original_name ?? '' })}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            {t('common.cancel')}
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm} disabled={isPending}>
            {isPending ? t('sources.detaching') : t('sources.detach')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
