import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import {
  fetchItems,
  createItem,
  updateItem,
  deleteItem,
  clearError,
} from '../store/itemsSlice'
import type { Item, ItemCreatePayload } from '../types/item'
import ItemCard from '../components/ItemCard'
import ItemForm from '../components/ItemForm'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorBanner from '../components/ErrorBanner'

type ModalState =
  | { kind: 'none' }
  | { kind: 'create' }
  | { kind: 'edit'; item: Item }
  | { kind: 'delete'; item: Item }

export default function ItemsPage() {
  const dispatch = useAppDispatch()
  const { items, status, error } = useAppSelector((s) => s.items)
  const [modal, setModal] = useState<ModalState>({ kind: 'none' })
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')

  useEffect(() => {
    dispatch(fetchItems())
  }, [dispatch])

  const closeModal = () => setModal({ kind: 'none' })

  const handleCreate = async (payload: ItemCreatePayload) => {
    await dispatch(createItem(payload)).unwrap()
    closeModal()
  }

  const handleEdit = async (payload: ItemCreatePayload) => {
    if (modal.kind !== 'edit') return
    await dispatch(updateItem({ id: modal.item.id, payload })).unwrap()
    closeModal()
  }

  const handleDelete = async () => {
    if (modal.kind !== 'delete') return
    await dispatch(deleteItem(modal.item.id)).unwrap()
    closeModal()
  }

  const handleToggle = (item: Item) => {
    dispatch(updateItem({ id: item.id, payload: { completed: !item.completed } }))
  }

  const filtered = items.filter((item) => {
    if (filter === 'active') return !item.completed
    if (filter === 'completed') return item.completed
    return true
  })

  const completedCount = items.filter((i) => i.completed).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Items</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {completedCount} of {items.length} completed
          </p>
        </div>
        <button
          onClick={() => setModal({ kind: 'create' })}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Item
        </button>
      </div>

      {/* Error */}
      {error && (
        <ErrorBanner message={error} onDismiss={() => dispatch(clearError())} />
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 rounded-lg bg-gray-100 p-1 w-fit">
        {(['all', 'active', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
              filter === f
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      {status === 'loading' && items.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 py-16 text-center">
          <p className="text-gray-400 text-sm">
            {filter === 'all' ? 'No items yet. Create one to get started.' : `No ${filter} items.`}
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onEdit={(i) => setModal({ kind: 'edit', item: i })}
              onDelete={(i) => setModal({ kind: 'delete', item: i })}
              onToggle={handleToggle}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {modal.kind === 'create' && (
        <Modal title="New Item" onClose={closeModal}>
          <ItemForm onSubmit={handleCreate} onCancel={closeModal} submitLabel="Create" />
        </Modal>
      )}

      {modal.kind === 'edit' && (
        <Modal title="Edit Item" onClose={closeModal}>
          <ItemForm
            initial={modal.item}
            onSubmit={handleEdit}
            onCancel={closeModal}
            submitLabel="Update"
          />
        </Modal>
      )}

      {modal.kind === 'delete' && (
        <Modal title="Delete Item" onClose={closeModal}>
          <ConfirmDialog
            message={`Are you sure you want to delete "${modal.item.title}"? This action cannot be undone.`}
            onConfirm={handleDelete}
            onCancel={closeModal}
            confirmLabel="Delete"
            danger
          />
        </Modal>
      )}
    </div>
  )
}
