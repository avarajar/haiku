import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ItemCard from '../ItemCard'
import type { Item } from '../../types/item'

const baseItem: Item = {
  id: 1,
  title: 'Test Item',
  description: 'A description',
  completed: false,
}

const completedItem: Item = {
  id: 2,
  title: 'Done Item',
  description: 'Already done',
  completed: true,
}

function renderCard(
  item: Item,
  handlers?: {
    onEdit?: (item: Item) => void
    onDelete?: (item: Item) => void
    onToggle?: (item: Item) => void
  },
) {
  const onEdit = handlers?.onEdit ?? vi.fn()
  const onDelete = handlers?.onDelete ?? vi.fn()
  const onToggle = handlers?.onToggle ?? vi.fn()
  render(<ItemCard item={item} onEdit={onEdit} onDelete={onDelete} onToggle={onToggle} />)
  return { onEdit, onDelete, onToggle }
}

describe('ItemCard', () => {
  describe('rendering', () => {
    it('renders the item title', () => {
      renderCard(baseItem)
      expect(screen.getByText('Test Item')).toBeInTheDocument()
    })

    it('renders the item description', () => {
      renderCard(baseItem)
      expect(screen.getByText('A description')).toBeInTheDocument()
    })

    it('does not render description element when description is empty', () => {
      const item: Item = { ...baseItem, description: undefined }
      renderCard(item)
      expect(screen.queryByText('A description')).not.toBeInTheDocument()
    })

    it('renders edit and delete buttons', () => {
      renderCard(baseItem)
      expect(screen.getByTitle('Edit')).toBeInTheDocument()
      expect(screen.getByTitle('Delete')).toBeInTheDocument()
    })

    it('renders toggle button with "Mark complete" title for incomplete item', () => {
      renderCard(baseItem)
      expect(screen.getByTitle('Mark complete')).toBeInTheDocument()
    })

    it('renders toggle button with "Mark incomplete" title for completed item', () => {
      renderCard(completedItem)
      expect(screen.getByTitle('Mark incomplete')).toBeInTheDocument()
    })

    it('applies line-through style to completed item title', () => {
      renderCard(completedItem)
      const title = screen.getByText('Done Item')
      expect(title.className).toContain('line-through')
    })

    it('does not apply line-through style to incomplete item title', () => {
      renderCard(baseItem)
      const title = screen.getByText('Test Item')
      expect(title.className).not.toContain('line-through')
    })
  })

  describe('interactions', () => {
    it('calls onToggle with the item when toggle button is clicked', async () => {
      const user = userEvent.setup()
      const { onToggle } = renderCard(baseItem)
      await user.click(screen.getByTitle('Mark complete'))
      expect(onToggle).toHaveBeenCalledOnce()
      expect(onToggle).toHaveBeenCalledWith(baseItem)
    })

    it('calls onToggle for completed item when toggle button is clicked', async () => {
      const user = userEvent.setup()
      const { onToggle } = renderCard(completedItem)
      await user.click(screen.getByTitle('Mark incomplete'))
      expect(onToggle).toHaveBeenCalledOnce()
      expect(onToggle).toHaveBeenCalledWith(completedItem)
    })

    it('calls onDelete with the item when delete button is clicked', async () => {
      const user = userEvent.setup()
      const { onDelete } = renderCard(baseItem)
      await user.click(screen.getByTitle('Delete'))
      expect(onDelete).toHaveBeenCalledOnce()
      expect(onDelete).toHaveBeenCalledWith(baseItem)
    })

    it('calls onEdit with the item when edit button is clicked', async () => {
      const user = userEvent.setup()
      const { onEdit } = renderCard(baseItem)
      await user.click(screen.getByTitle('Edit'))
      expect(onEdit).toHaveBeenCalledOnce()
      expect(onEdit).toHaveBeenCalledWith(baseItem)
    })
  })
})
