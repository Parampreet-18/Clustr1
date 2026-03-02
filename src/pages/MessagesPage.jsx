import { useState } from 'react'
import ChatList from '@/components/chat/ChatList'
import ChatWindow from '@/components/chat/ChatWindow'
import UserSearch from '@/components/chat/UserSearch'
import { useAuth } from '@/context/AuthContext'
import { createChat } from '@/lib/db'

export default function MessagesPage() {
  const { user } = useAuth()
  const [selectedChat, setSelectedChat] = useState(null)
  const [otherUser, setOtherUser] = useState(null)
  const [showSearch, setShowSearch] = useState(false)

  const handleSelectChat = (chat) => {
    setSelectedChat(chat)
    const otherUid = chat.participants.find(uid => uid !== user.uid)
    // Other user data will be loaded by ChatWindow
    setOtherUser({ uid: otherUid })
  }

  const handleStartChat = async (targetUser) => {
    const chatId = await createChat(user.uid, targetUser.uid)
    setSelectedChat({ id: chatId, participants: [user.uid, targetUser.uid] })
    setOtherUser(targetUser)
    setShowSearch(false)
  }

  return (
    <div className="h-[calc(100vh-60px)] flex">
      <div className="w-[320px] flex flex-col">
        <div className="p-4 border-b border-border flex items-center justify-between bg-white">
          <h2 className="font-display font-bold text-[18px] text-ink">Messages</h2>
          <button
            onClick={() => setShowSearch(true)}
            className="px-3 py-1.5 rounded-[8px] bg-brand-500 text-white text-[12px] font-semibold hover:bg-brand-600 transition-colors"
          >
            New Chat
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <ChatList
            onSelectChat={handleSelectChat}
            selectedChatId={selectedChat?.id}
          />
        </div>
      </div>

      <div className="flex-1">
        <ChatWindow chat={selectedChat} otherUser={otherUser} />
      </div>

      {showSearch && (
        <UserSearch
          onClose={() => setShowSearch(false)}
          onSelectUser={handleStartChat}
        />
      )}
    </div>
  )
}