import { useState } from 'react'
import { ChevronDown, UserPlus, GraduationCap, MessageCircle, BookOpen } from 'lucide-react'
import clsx from 'clsx'

const TABS = [
  { label: 'All', icon: null },
  { label: 'Queries', icon: UserPlus },
  { label: 'Teaching', icon: GraduationCap },
  { label: 'Discussions', icon: MessageCircle },
  { label: 'Seeking', icon: BookOpen }
]

export default function SortBar() {
  const [active, setActive] = useState('All')

  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-border sticky top-[60px] z-10">
      <div className="flex gap-1">
        {TABS.map(t => (
          <button
            key={t.label}
            onClick={() => setActive(t.label)}
            className={clsx(
              'px-3.5 py-2 rounded-[9px] text-[13px] font-semibold transition-all flex items-center gap-1.5',
              active === t.label
                ? 'bg-brand-50 text-brand-500'
                : 'text-ink-muted hover:bg-bg hover:text-ink'
            )}
          >
            {t.icon && <t.icon size={14} />}
            {t.label}
          </button>
        ))}
      </div>
      <button className="flex items-center gap-1 text-[13px] text-ink-muted font-medium hover:text-ink transition-colors">
        Sort by: <span className="font-semibold text-ink">Following</span>
        <ChevronDown size={14} />
      </button>
    </div>
  )
}