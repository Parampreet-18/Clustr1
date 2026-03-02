import { useEffect, useState } from 'react'
import { subscribeToUserChats, getUserProfile } from '@/lib/db'
import { useAuth } from '@/context/AuthContext'
import { Avatar } from '@/components/shared'

export default function ChatList({ onSelectChat, selectedChatId }) {
  const { user } = useAuth()
  const [chats, setChats] = useState([])
  const [otherUsers, setOtherUsers] = useState({})

  useEffect(() => {
    if (!user) return
    const unsub = subscribeToUserChats(user.uid, async (chatData) => {
      setChats(chatData)
      // Fetch other users' profiles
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

  return (
    <div className="w-full h-full bg-white border-r border-border overflow-y-auto">
      <div className="p-4 border-b border-border">
        <h2 className="font-display font-bold text-[18px] text-ink">Messages</h2>
      </div>
      {chats.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-ink-muted text-[14px]">No conversations yet</p>
          <p className="text-ink-faint text-[12px] mt-1">Start chatting with someone!</p>
        </div>
      ) : (
        <div className="flex flex-col">
          {chats.map(chat => {
            const otherUid = chat.participants.find(uid => uid !== user.uid)
            const otherUser = otherUsers[otherUid]
            return (
              <button
                key={chat.id}
                onClick={() => onSelectChat(chat)}
                className={`flex items-center gap-3 p-4 hover:bg-bg transition-colors text-left border-b border-border ${selectedChatId === chat.id ? 'bg-brand-50' : ''}`}
              >
                <Avatar
                  src={otherUser?.photoURL || `https://api.dicebear.com/7.x/notionists/svg?seed=${otherUid}`}
                  alt={otherUser?.displayName || 'User'}
                  size={48}
                  rounded="rounded-full"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[14px] text-ink truncate">
                    {otherUser?.displayName || 'Unknown User'}
                  </p>
                  <p className="text-[13px] text-ink-muted truncate">
                    @{otherUser?.username || otherUser?.userId || 'user'}
                  </p>
                  <p className="text-[12px] text-ink-faint truncate mt-0.5">
                    {chat.lastMessage || 'No messages yet'}
                  </p>
                </div>
                {chat.lastMessageAt && (
                  <span className="text-[11px] text-ink-faint flex-shrink-0">
                    {timeAgo(chat.lastMessageAt)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
