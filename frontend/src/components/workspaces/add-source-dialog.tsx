import { useRef, useState } from 'react'
import { ArrowRight, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

type AddSourceDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUploadFile: (file: File) => void
  onAttachUrl: (url: string) => void
  isUploading: boolean
  isCapturing: boolean
}

export function AddSourceDialog({
  open,
  onOpenChange,
  onUploadFile,
  onAttachUrl,
  isUploading,
  isCapturing,
}: AddSourceDialogProps) {
  const { t } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [linkUrl, setLinkUrl] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const isPending = isUploading || isCapturing

  const resetForm = () => {
    setLinkUrl('')
    setIsDragging(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) resetForm()
    onOpenChange(nextOpen)
  }

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0]
    if (!file || isPending) return
    onUploadFile(file)
  }

  const submitUrl = () => {
    const trimmed = linkUrl.trim()
    if (!trimmed || isPending) return
    onAttachUrl(trimmed)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('sources.dialog.title')}</DialogTitle>
          <DialogDescription>{t('sources.dialog.description')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="source-link">{t('sources.dialog.linkLabel')}</Label>
            <div className="flex gap-2">
              <Input
                id="source-link"
                type="url"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    submitUrl()
                  }
                }}
                placeholder={t('sources.dialog.linkPlaceholder')}
                disabled={isPending}
              />
              <Button
                type="button"
                size="icon"
                onClick={submitUrl}
                disabled={!linkUrl.trim() || isPending}
                aria-label={t('sources.dialog.continue')}
              >
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>

          <div className="relative">
            <Separator />
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-xs text-muted-foreground">
              {t('sources.dialog.or')}
            </span>
          </div>

          <div
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                fileInputRef.current?.click()
              }
            }}
            onDragOver={(event) => {
              event.preventDefault()
              if (!isPending) setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setIsDragging(false)
              handleFiles(event.dataTransfer.files)
            }}
            onClick={() => !isPending && fileInputRef.current?.click()}
            className={cn(
              'flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-6 text-center transition-colors',
              isPending && 'pointer-events-none opacity-60',
              isDragging
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/40 hover:bg-muted/30',
            )}
          >
            <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
              <Upload className="size-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">{t('sources.dialog.dropzoneTitle')}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('sources.dialog.dropzoneHint')}
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(event) => handleFiles(event.target.files)}
          />

          {isCapturing && (
            <p className="text-center text-xs text-muted-foreground">
              {t('sources.capturing')}
            </p>
          )}
          {isUploading && (
            <p className="text-center text-xs text-muted-foreground">{t('common.uploading')}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
