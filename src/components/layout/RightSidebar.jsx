import { useState, useEffect } from 'react'
import { MessageSquare, GraduationCap, Pencil, MoreHorizontal, SlidersHorizontal } from 'lucide-react'
import { Avatar } from '@/components/shared'
import clsx from 'clsx'
import { useAuth } from '@/context/AuthContext'
import { subscribeToUserChats, getUserProfile, createChat, toggleFollow, checkIsFollowing } from '@/lib/db'
import { useNavigate } from 'react-router-dom'

function WidgetShell({ children, className = '' }) {
  return (
    <div className={clsx('bg-white border border-border rounded-card shadow-card overflow-hidden', className)}>
      {children}
    </div>
  )
}

function WidgetHeader({ icon: Icon, title, action, actionLabel = 'See All' }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
      <h3 className="font-display font-bold text-[15px] text-ink flex items-center gap-2">
        <Icon size={16} className="text-brand-500" /> {title}
      </h3>
      {action
        ? <button onClick={action} className="text-ink-faint hover:text-ink-muted transition-colors"><MoreHorizontal size={16} /></button>
        : <a href="#" className="text-[12.5px] font-semibold text-brand-500 hover:underline">{actionLabel}</a>
      }
    </div>
  )
}

// ─── Messages Widget ─────────────────────────────────────────────────────────
function MessagesWidget() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [chats, setChats] = useState([])
  const [otherUsers, setOtherUsers] = useState({})

  useEffect(() => {
    if (!user) return
    const unsub = subscribeToUserChats(user.uid, async (chatData) => {
      setChats(chatData.slice(0, 4)) // Show only 4 most recent
      const otherUids = chatData.flatMap(c => c.participants).filter(uid => uid !== user.uid)
      const uniqueUids = [...new Set(otherUids)]
      const profiles = {}
      for (const uid of uniqueUids) {
        profiles[uid] = await getUserProfile(uid)
      }
      setOtherUsers(profiles)
    })
    return unsub
  }, [user])

  const timeAgo = (ts) => {
    if (!ts) return ''
    const ms = Date.now() - (ts.toMillis ? ts.toMillis() : ts)
    const mins = Math.floor(ms / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h`
    return `${Math.floor(hrs / 24)}d`
  }

  const handleChatClick = async (chat) => {
    const otherUid = chat.participants.find(uid => uid !== user.uid)
    await createChat(user.uid, otherUid)
    navigate('/messages')
  }

  const handleUserClick = (e, otherUid) => {
    e.stopPropagation()
    navigate(`/profile/${otherUid}`)
  }

  return (
    <WidgetShell>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
        <h3 className="font-display font-bold text-[15px] text-ink flex items-center gap-2">
          <MessageSquare size={16} className="text-brand-500" /> Messages
        </h3>
        <button onClick={() => navigate('/messages')} className="text-ink-faint hover:text-ink-muted transition-colors"><Pencil size={15} /></button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-border">
        <input
          type="text"
          placeholder="Search messages..."
          className="flex-1 bg-bg border border-border rounded-[8px] px-3 py-1.5 text-[13px] outline-none text-ink placeholder:text-ink-faint focus:border-brand-500 transition-colors"
        />
        <SlidersHorizontal size={14} className="text-ink-faint" />
      </div>

      {/* List */}
      <ul>
        {chats.length === 0 ? (
          <li className="px-4 py-6 text-center">
            <p className="text-ink-muted text-[13px]">No messages yet</p>
            <button 
              onClick={() => navigate('/messages')}
              className="mt-2 text-brand-500 text-[12px] font-semibold hover:underline"
            >
              Start a conversation
            </button>
          </li>
        ) : (
          chats.map(chat => {
            const otherUid = chat.participants.find(uid => uid !== user.uid)
            const otherUser = otherUsers[otherUid]
            return (
              <li 
                key={chat.id} 
                onClick={() => handleChatClick(chat)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-bg cursor-pointer transition-colors"
              >
                <div 
                  className="relative flex-shrink-0 cursor-pointer"
                  onClick={(e) => handleUserClick(e, otherUid)}
                >
                  <Avatar src={otherUser?.photoURL || `https://api.dicebear.com/7.x/notionists/svg?seed=${otherUid}`} alt={otherUser?.displayName || 'User'} size={38} rounded="rounded-[11px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p 
                    onClick={(e) => handleUserClick(e, otherUid)}
                    className="text-[13.5px] font-semibold text-ink truncate cursor-pointer hover:text-brand-500 transition-colors"
                  >
                    {otherUser?.displayName || 'Unknown User'}
                  </p>
                  <p className="text-[12px] text-ink-faint truncate">{chat.lastMessage || 'No messages yet'}</p>
                </div>
                {chat.lastMessageAt && (
                  <span className="text-[11px] text-ink-faint flex-shrink-0">{timeAgo(chat.lastMessageAt)}</span>
                )}
              </li>
            )
          })
        )}
      </ul>

      <button onClick={() => navigate('/messages')} className="block w-full text-center py-3 text-[13px] font-bold text-brand-500 border-t border-border hover:bg-brand-50 transition-colors">
        View All Messages
      </button>
    </WidgetShell>
  )
}

// ─── Top Contributors Widget ─────────────────────────────────────────────────────
function TopContributorsWidget() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [followed, setFollowed] = useState({})
  const [teachers, setTeachers] = useState([
    { id: 't1', uid: 'sample1', name: 'Zain Culhane', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=zain&backgroundColor=e8d5f0', skill: 'Python · Data Science · ML' },
    { id: 't2', uid: 'sample2', name: 'Randy Lipshutz', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=randyl&backgroundColor=b4f0e0', skill: 'Photography · Lightroom' },
    { id: 't3', uid: 'sample3', name: 'Craig Botosh', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=craig&backgroundColor=ffd5dc', skill: 'Spanish · French · Linguistics' },
    { id: 't4', uid: 'sample4', name: 'Lena Stanton', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=lena2&backgroundColor=fff0b3', skill: 'Music Theory · Piano' },
  ])

  useEffect(() => {
    if (!user) return
    teachers.forEach(async (t) => {
      if (t.uid?.startsWith('sample')) return
      const isFollowing = await checkIsFollowing(user.uid, t.uid)
      setFollowed(prev => ({ ...prev, [t.id]: isFollowing }))
    })
  }, [user, teachers])

  const handleFollow = async (e, teacher) => {
    e.stopPropagation()
    if (!user) return
    const isFollowing = followed[teacher.id]
    await toggleFollow(user.uid, teacher.uid, isFollowing, profile?.displayName || user.displayName, profile?.photoURL || user.photoURL)
    setFollowed(prev => ({ ...prev, [teacher.id]: !isFollowing }))
  }

  const handleProfileClick = (teacher) => {
    if (teacher.uid?.startsWith('sample')) return
    navigate(`/profile/${teacher.uid}`)
  }

  return (
    <WidgetShell>
      <WidgetHeader icon={GraduationCap} title="Top Contributors" />
      <ul className="pb-2">
        {teachers.map(t => (
          <li 
            key={t.id} 
            onClick={() => handleProfileClick(t)}
            className="flex items-center gap-2.5 px-3.5 py-2.5 hover:bg-bg cursor-pointer transition-colors"
          >
            <Avatar src={t.avatar} alt={t.name} size={38} rounded="rounded-[11px]" />
            <div className="flex-1 min-w-0">
              <p className="text-[13.5px] font-bold text-ink">{t.name}</p>
              <p className="text-[11.5px] text-ink-faint truncate mt-0.5">{t.skill}</p>
            </div>
            <button
              onClick={(e) => handleFollow(e, t)}
              className={clsx(
                'px-3 py-1 rounded-full text-[12px] font-bold border-[1.5px] transition-all',
                followed[t.id]
                  ? 'bg-brand-50 border-brand-500 text-brand-500'
                  : 'border-brand-500 text-brand-500 hover:bg-brand-50'
              )}
            >
              {followed[t.id] ? 'Following' : 'Follow'}
            </button>
          </li>
        ))}
      </ul>
    </WidgetShell>
  )
}

export default function RightSidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-[300px] px-4 py-4 sticky top-[60px] h-[calc(100vh-60px)] overflow-y-auto scrollbar-hide gap-3.5">
      <TopContributorsWidget />
      <MessagesWidget />
    </aside>
  )
}