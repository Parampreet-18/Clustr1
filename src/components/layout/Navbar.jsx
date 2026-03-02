import { useState, useRef, useEffect } from 'react'
import { Search, Bell, Bookmark, ChevronDown, LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Avatar } from '@/components/shared'
import NotificationDropdown from '@/components/notifications/NotificationDropdown'
import { subscribeToNotifications, markNotificationAsRead, acceptSkillMatch, declineSkillMatch } from '@/lib/db'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const notificationRef = useRef(null)

  const displayName = profile?.displayName ?? user?.displayName ?? 'User'
  const photoURL    = profile?.photoURL    ?? user?.photoURL
                      ?? `https://api.dicebear.com/7.x/notionists/svg?seed=${user?.uid}&backgroundColor=b6e3f4`

  const unreadCount = notifications.filter(n => !n.read).length

  useEffect(() => {
    if (!user) return
    
    // Subscribe to real-time notifications
    const unsubscribe = subscribeToNotifications(user.uid, (notifs) => {
      // Transform Firestore data to match the format expected by NotificationDropdown
      const formattedNotifs = notifs.map(n => ({
        id: n.id,
        type: n.type,
        name: n.senderName,
        avatar: n.senderPhoto || `https://api.dicebear.com/7.x/notionists/svg?seed=${n.senderId}&backgroundColor=b6e3f4`,
        action: n.action,
        target: n.target,
        time: formatTime(n.createdAt),
        read: n.read,
        postId: n.postId
      }))
      setNotifications(formattedNotifs)
    })

    return () => unsubscribe()
  }, [user])

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now'
    const ms = Date.now() - (timestamp.toMillis ? timestamp.toMillis() : timestamp)
    const mins = Math.floor(ms / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleMarkAsRead = async (id) => {
    await markNotificationAsRead(id)
  }

  const handleAccept = async (id) => {
    await acceptSkillMatch(id)
  }

  const handleDecline = async (id) => {
    await declineSkillMatch(id)
  }

  const handleMarkAllAsRead = () => {
    notifications.filter(n => !n.read).forEach(n => markNotificationAsRead(n.id))
  }

  return (
    <header className="sticky top-0 z-50 h-[60px] bg-white border-b border-border shadow-sm flex items-center px-6">
      {/* Logo */}
      <a href="/feed" className="flex items-center flex-shrink-0 no-underline group">
        <div className="relative w-[42px] h-[42px] rounded-[12px]  transition-all duration-300 ">
          <img 
            src="/f1.png" 
            alt="Clustr Logo" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 ring-2 ring-white/20 rounded-[12px]" />
        </div>
        <span className="font-display font-extrabold text-[22px] tracking-[-0.5px] text-ink transition-colors group-hover:text-brand-500 -ml-1">
          lustr
        </span>
      </a>

      {/* Search - Centered */}
      <div className="flex-1 flex justify-center">
        <div className="w-full max-w-[440px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" size={15} />
          <input
            type="text"
            placeholder="Search skills, people, topics..."
            className="w-full h-[38px] bg-bg border-[1.5px] border-border rounded-[10px] pl-9 pr-4 text-[13.5px] text-ink placeholder:text-ink-faint outline-none transition-all focus:border-brand-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,107,255,0.1)]"
          />
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            className="relative w-[38px] h-[38px] rounded-[10px] flex items-center justify-center text-ink-muted hover:bg-bg hover:text-ink transition-colors"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-[7px] right-[7px] w-2 h-2 bg-danger rounded-full border-2 border-white" />
            )}
          </button>

          <NotificationDropdown
            isOpen={isNotificationOpen}
            onClose={() => setIsNotificationOpen(false)}
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onAccept={handleAccept}
            onDecline={handleDecline}
            onMarkAllAsRead={handleMarkAllAsRead}
          />
        </div>
        <button className="w-[38px] h-[38px] rounded-[10px] flex items-center justify-center text-ink-muted hover:bg-bg hover:text-ink transition-colors">
          <Bookmark size={20} />
        </button>

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropOpen(v => !v)}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-[12px] border-[1.5px] border-border bg-white hover:bg-bg transition-colors"
          >
            <Avatar src={photoURL} alt={displayName} size={30} rounded="rounded-[8px]" />
            <span className="text-[13.5px] font-bold text-ink max-w-[120px] truncate">{displayName}</span>
            <ChevronDown size={14} className="text-ink-faint" />
          </button>

          {dropOpen && (
            <div className="absolute right-0 top-12 bg-white border border-border rounded-xl shadow-hover z-50 py-1 min-w-[180px]">
              <a href="/profile" onClick={() => setDropOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] font-semibold text-ink hover:bg-bg transition-colors">
                <Avatar src={photoURL} alt={displayName} size={24} rounded="rounded-[6px]" />
                View Profile
              </a>
              <div className="h-px bg-border my-1" />
              <button
                onClick={() => { signOut(); setDropOpen(false) }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] font-semibold text-danger hover:bg-[#FFF0F3] transition-colors"
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}