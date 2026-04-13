import type { Item } from '../types/item'

interface Props {
  item: Item
  onEdit: (item: Item) => void
  onDelete: (item: Item) => void
  onToggle: (item: Item) => void
}

export default function ItemCard({ item, onEdit, onDelete, onToggle }: Props) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-sm transition-all ${
        item.completed ? 'border-green-200 bg-green-50/30' : 'border-gray-200'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <button
            onClick={() => onToggle(item)}
            title={item.completed ? 'Mark incomplete' : 'Mark complete'}
            className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors ${
              item.completed
                ? 'border-green-500 bg-green-500 text-white'
                : 'border-gray-300 hover:border-indigo-400'
            }`}
          >
            {item.completed && (
              <svg className="h-3 w-3" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
              </svg>
            )}
          </button>

          <div className="min-w-0">
            <p
              className={`text-sm font-semibold truncate ${
                item.completed ? 'line-through text-gray-400' : 'text-gray-900'
              }`}
            >
              {item.title}
            </p>
            {item.description && (
              <p className="mt-0.5 text-xs text-gray-500 line-clamp-2">{item.description}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => onEdit(item)}
            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            title="Edit"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-1.414.586H9v-2a2 2 0 01.586-1.414z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(item)}
            className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="Delete"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
