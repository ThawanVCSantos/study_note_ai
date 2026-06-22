import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Clock, FileText, FolderOpen, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { PressableSurface } from '@/components/interaction/pressable-surface'
import { DeleteWorkspaceDialog } from '@/components/workspaces/delete-workspace-dialog'
import { RenameWorkspaceDialog } from '@/components/workspaces/rename-workspace-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { RelativeTime } from '@/components/common/relative-time'
import type { Workspace } from '@/types/workspace'
import { cn } from '@/lib/utils'

type WorkspaceCardProps = {
  workspace: Workspace
}

export function WorkspaceCard({ workspace }: WorkspaceCardProps) {
  const { t } = useTranslation()
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const sourcesLabel = t('workspaces.cardSources', {
    count: workspace.total_documents,
  })

  return (
    <>
      <div className="group/card relative h-full">
        <Link
          to="/workspaces/$id"
          params={{ id: workspace.id }}
          className="block h-full"
        >
          <PressableSurface className="h-full rounded-xl">
            <Card
              className={cn(
                'flex h-full min-h-28 flex-col transition-[box-shadow,transform] duration-200',
                'cursor-pointer hover:ring-primary/25 active:scale-[0.99]',
              )}
            >
              <CardHeader className="pb-0">
                <div className="flex items-start gap-3 pr-8">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover/card:bg-primary/10 group-hover/card:text-primary">
                    <FolderOpen className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="line-clamp-2">{workspace.name}</CardTitle>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="mt-auto pt-3">
                <Badge variant="secondary">
                  <FileText data-icon="inline-start" />
                  {sourcesLabel}
                </Badge>
              </CardContent>

              <CardFooter className="gap-1.5 border-t py-2.5 text-xs text-muted-foreground">
                <Clock className="size-3.5 shrink-0" />
                <span className="truncate">
                  {t('workspaces.cardLastActivity')}{' '}
                  <RelativeTime date={workspace.last_activity_at} />
                </span>
              </CardFooter>
            </Card>
          </PressableSurface>
        </Link>

        <div className="absolute top-3 right-3 z-10">
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className={cn(
                  'text-muted-foreground opacity-0 transition-opacity max-sm:opacity-100',
                  'group-hover/card:opacity-100 focus-visible:opacity-100',
                  menuOpen && 'opacity-100',
                )}
                aria-label={t('workspaces.actions')}
                onClick={(event) => event.preventDefault()}
              >
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={() => {
                  setMenuOpen(false)
                  setRenameOpen(true)
                }}
              >
                <Pencil />
                {t('workspaces.rename')}
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => {
                  setMenuOpen(false)
                  setDeleteOpen(true)
                }}
              >
                <Trash2 />
                {t('workspaces.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <RenameWorkspaceDialog
        workspace={workspace}
        open={renameOpen}
        onOpenChange={setRenameOpen}
      />
      <DeleteWorkspaceDialog
        workspace={workspace}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  )
}
