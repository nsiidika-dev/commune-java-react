import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

let accessToken: string | null = null
let refreshPromise: Promise<string> | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function getAccessToken() {
  return accessToken
}

const client = axios.create({ baseURL: BASE_URL, withCredentials: true })

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

client.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    if (error.response?.status === 401 && !original._retry &&
        !original.url?.includes('/auth/')) {
      original._retry = true
      if (!refreshPromise) {
        refreshPromise = client.post<{ accessToken: string }>('/auth/refresh')
          .then((r) => {
            setAccessToken(r.data.accessToken)
            return r.data.accessToken
          })
          .catch((err) => {
            setAccessToken(null)
            window.location.href = '/login'
            throw err
          })
          .finally(() => { refreshPromise = null })
      }
      const newToken = await refreshPromise
      original.headers.Authorization = `Bearer ${newToken}`
      return client(original)
    }
    return Promise.reject(error)
  }
)

export default client
