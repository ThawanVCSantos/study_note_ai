import axios from 'axios'
import type { TFunction } from 'i18next'

type ApiErrorDetail = {
  code?: string
  detail?: string
}

export function getApiErrorMessage(error: unknown, fallback: string, t?: TFunction): string {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  const data = error.response?.data as ApiErrorDetail | string | undefined

  if (typeof data === 'string') {
    return data
  }

  if (data && typeof data.detail === 'string') {
    return data.detail
  }

  if (data?.code && t) {
    const translated = t(`apiErrors.${data.code}`, { defaultValue: '' })

    if (translated) {
      return translated
    }
  }

  return fallback
}
