import { Link } from '@tanstack/react-router'
import { BookOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { ThemeToggle } from '@/components/layout/theme-toggle'

type AppHeaderProps = {
  title?: string
}

export function AppHeader({ title }: AppHeaderProps) {
  const { t } = useTranslation()

  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border px-6">
      <Link
        to="/workspaces"
        className="flex items-center gap-2 rounded-lg transition-opacity hover:opacity-80"
      >
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <BookOpen className="size-4" />
        </div>
        <span className="text-sm font-semibold tracking-tight">{t('common.appName')}</span>
      </Link>

      {title && (
        <>
          <span className="text-muted-foreground">/</span>
          <h1 className="truncate text-sm font-medium">{title}</h1>
        </>
      )}

      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  )
}
