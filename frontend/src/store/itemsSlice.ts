import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { itemsApi } from '../services/api'
import type { Item, ItemCreatePayload, ItemUpdatePayload } from '../types/item'

interface ItemsState {
  items: Item[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  selectedId: number | null
}

const initialState: ItemsState = {
  items: [],
  status: 'idle',
  error: null,
  selectedId: null,
}

// ── Thunks ─────────────────────────────────────────────────────────────────────

export const fetchItems = createAsyncThunk('items/fetchAll', async () => {
  return await itemsApi.list()
})

export const createItem = createAsyncThunk(
  'items/create',
  async (payload: ItemCreatePayload) => {
    return await itemsApi.create(payload)
  },
)

export const updateItem = createAsyncThunk(
  'items/update',
  async ({ id, payload }: { id: number; payload: ItemUpdatePayload }) => {
    return await itemsApi.update(id, payload)
  },
)

export const deleteItem = createAsyncThunk('items/delete', async (id: number) => {
  await itemsApi.remove(id)
  return id
})

// ── Slice ──────────────────────────────────────────────────────────────────────

const itemsSlice = createSlice({
  name: 'items',
  initialState,
  reducers: {
    selectItem(state, action: PayloadAction<number | null>) {
      state.selectedId = action.payload
    },
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // fetchItems
    builder.addCase(fetchItems.pending, (state) => {
      state.status = 'loading'
      state.error = null
    })
    builder.addCase(fetchItems.fulfilled, (state, action) => {
      state.status = 'succeeded'
      state.items = action.payload
    })
    builder.addCase(fetchItems.rejected, (state, action) => {
      state.status = 'failed'
      state.error = action.error.message ?? 'Failed to fetch items'
    })

    // createItem
    builder.addCase(createItem.fulfilled, (state, action) => {
      state.items.push(action.payload)
    })
    builder.addCase(createItem.rejected, (state, action) => {
      state.error = action.error.message ?? 'Failed to create item'
    })

    // updateItem
    builder.addCase(updateItem.fulfilled, (state, action) => {
      const index = state.items.findIndex((i) => i.id === action.payload.id)
      if (index !== -1) state.items[index] = action.payload
    })
    builder.addCase(updateItem.rejected, (state, action) => {
      state.error = action.error.message ?? 'Failed to update item'
    })

    // deleteItem
    builder.addCase(deleteItem.fulfilled, (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload)
      if (state.selectedId === action.payload) state.selectedId = null
    })
    builder.addCase(deleteItem.rejected, (state, action) => {
      state.error = action.error.message ?? 'Failed to delete item'
    })
  },
})

export const { selectItem, clearError } = itemsSlice.actions
export default itemsSlice.reducer
