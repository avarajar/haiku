export interface Item {
  id: number
  title: string
  description?: string
  completed: boolean
  created_at?: string
  updated_at?: string
}

export interface ItemCreatePayload {
  title: string
  description?: string
  completed?: boolean
}

export interface ItemUpdatePayload {
  title?: string
  description?: string
  completed?: boolean
}

export interface ApiError {
  message: string
  status?: number
}
