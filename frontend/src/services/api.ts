import axios, { AxiosError } from 'axios'
import type { Item, ItemCreatePayload, ItemUpdatePayload } from '../types/item'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
})

client.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const message =
      (error.response?.data as { detail?: string })?.detail ??
      error.message ??
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  },
)

// ── Items ──────────────────────────────────────────────────────────────────────

export const itemsApi = {
  list: async (): Promise<Item[]> => {
    const { data } = await client.get<Item[]>('/api/items/')
    return data
  },

  get: async (id: number): Promise<Item> => {
    const { data } = await client.get<Item>(`/api/items/${id}/`)
    return data
  },

  create: async (payload: ItemCreatePayload): Promise<Item> => {
    const { data } = await client.post<Item>('/api/items/', payload)
    return data
  },

  update: async (id: number, payload: ItemUpdatePayload): Promise<Item> => {
    const { data } = await client.patch<Item>(`/api/items/${id}/`, payload)
    return data
  },

  remove: async (id: number): Promise<void> => {
    await client.delete(`/api/items/${id}/`)
  },
}

// ── Health ─────────────────────────────────────────────────────────────────────

export interface HealthStatus {
  status: string
  version?: string
  database?: string
  cache?: string
}

export const healthApi = {
  check: async (): Promise<HealthStatus> => {
    const { data } = await client.get<HealthStatus>('/api/health/')
    return data
  },
}
