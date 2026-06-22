import { useRelativeTimeTick } from '@/hooks/use-relative-time-tick'
import { formatRelativeTime } from '@/lib/format-relative-time'

type RelativeTimeProps = {
  date: string
  className?: string
}

export function RelativeTime({ date, className }: RelativeTimeProps) {
  useRelativeTimeTick()

  return (
    <time dateTime={date} className={className}>
      {formatRelativeTime(date)}
    </time>
  )
}
