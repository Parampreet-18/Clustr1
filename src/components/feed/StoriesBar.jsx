import { stories } from '@/data/mockData'

function StoryBubble({ story }) {
  return (
    <div className="flex flex-col items-center gap-1.5 cursor-pointer flex-shrink-0 group">
      <div className="relative w-[58px] h-[58px]">
        {/* Gradient ring */}
        <div className={`w-full h-full rounded-2xl p-[2.5px] ${
          story.isOwn
            ? 'bg-border'
            : 'bg-[conic-gradient(from_0deg,#1A6BFF,#00B574,#FF6B2B,#7C4DFF,#1A6BFF)]'
        } transition-transform group-hover:-translate-y-0.5 duration-200`}>
          <img
            src={story.avatar}
            alt={story.name}
            className="w-full h-full rounded-[13px] object-cover border-[2.5px] border-white"
          />
        </div>
        {/* Add badge for own story */}
        {story.isOwn && (
          <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-brand-500 rounded-full border-2 border-white flex items-center justify-center text-white text-[13px] font-bold leading-none">
            +
          </span>
        )}
      </div>
      <p className="text-[11px] font-semibold text-ink-muted max-w-[58px] text-center truncate">
        {story.name}
      </p>
    </div>
  )
}

export default function StoriesBar() {
  return (
    <div className="bg-white border-b border-border px-5 py-4 flex items-center gap-5 overflow-x-auto scrollbar-hide">
      {stories.map(s => <StoryBubble key={s.id} story={s} />)}
    </div>
  )
}