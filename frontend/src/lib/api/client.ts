import axios from 'axios'

import i18n from '@/i18n'

export const apiClient = axios.create({
  baseURL: '/api',
})

apiClient.interceptors.request.use((config) => {
  config.headers.set('Accept-Language', i18n.language)
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API]', error)
    return Promise.reject(error)
  },
)
