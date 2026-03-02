import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { getUserByUsername } from '@/lib/db'
import { Avatar } from '@/components/shared'

export default function UserSearch({ onClose, onSelectUser }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    
    setLoading(true)
    setError(null)
    try {
      const user = await getUserByUsername(query.trim().toLowerCase())
      if (user) {
        setResults(user)
      } else {
        setError('User not found')
        setResults(null)
      }
    } catch (err) {
      setError('Failed to search')
      console.error(err)
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[20px] w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-[16px] text-ink">Start New Conversation</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-bg text-ink-muted transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" size={18} />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by username..."
              className="w-full pl-10 pr-4 py-2.5 bg-bg border border-border rounded-[12px] text-[14px] text-ink placeholder:text-ink-faint outline-none focus:border-brand-500"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-brand-500 text-white text-[12px] font-semibold rounded-[8px] hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? '...' : 'Search'}
            </button>
          </form>

          {error && (
            <div className="mt-3 p-3 bg-[#FFF0F3] border border-danger rounded-[10px] text-[13px] text-danger">
              {error}
            </div>
          )}

          {results && (
            <button
              onClick={() => onSelectUser(results)}
              className="w-full mt-4 flex items-center gap-3 p-3 rounded-[12px] border border-border hover:bg-bg transition-colors text-left"
            >
              <Avatar
                src={results.photoURL || `https://api.dicebear.com/7.x/notionists/svg?seed=${results.uid}`}
                alt={results.displayName}
                size={48}
                rounded="rounded-full"
              />
              <div className="flex-1">
                <p className="font-semibold text-[15px] text-ink">{results.displayName}</p>
                <p className="text-[13px] text-ink-muted">@{results.username}</p>
                {results.bio && (
                  <p className="text-[12px] text-ink-faint mt-1 truncate">{results.bio}</p>
                )}
              </div>
              <span className="px-3 py-1 bg-brand-500 text-white text-[12px] font-semibold rounded-full">
                Chat
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
