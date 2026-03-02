import { useEffect, useState, useRef } from 'react'
import { subscribeToMessages, sendMessage } from '@/lib/db'
import { useAuth } from '@/context/AuthContext'
import { Avatar } from '@/components/shared'
import { Send } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function ChatWindow({ chat, otherUser }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (!chat) return
    const unsub = subscribeToMessages(chat.id, (msgs) => {
      setMessages(msgs)
    })
    return unsub
  }, [chat])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !chat || sending) return
    
    setSending(true)
    try {
      await sendMessage(chat.id, {
        senderUid: user.uid,
        text: newMessage.trim(),
      })
      setNewMessage('')
    } catch (err) {
      console.error('Failed to send message:', err)
    }
    setSending(false)
  }

  const handleProfileClick = () => {
    if (otherUser?.uid) {
      navigate(`/profile/${otherUser.uid}`)
    }
  }

  const formatTime = (ts) => {
    if (!ts) return ''
    const date = ts.toDate ? ts.toDate() : new Date(ts)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  if (!chat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-bg">
        <div className="text-center">
          <p className="text-ink-muted text-[16px]">Select a conversation</p>
          <p className="text-ink-faint text-[14px] mt-1">Choose someone to start chatting</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header */}
      <div className="h-[60px] border-b border-border flex items-center gap-3 px-4 cursor-pointer hover:bg-bg transition-colors" onClick={handleProfileClick}>
        <Avatar
          src={otherUser?.photoURL || `https://api.dicebear.com/7.x/notionists/svg?seed=${otherUser?.uid}`}
          alt={otherUser?.displayName || 'User'}
          size={40}
          rounded="rounded-full"
        />
        <div>
          <p className="font-semibold text-[15px] text-ink hover:text-brand-500 transition-colors">
            {otherUser?.displayName || 'Unknown User'}
          </p>
          <p className="text-[12px] text-ink-muted">
            @{otherUser?.username || otherUser?.userId || 'user'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-bg">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-ink-muted text-[14px]">No messages yet</p>
            <p className="text-ink-faint text-[12px]">Say hello!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderUid === user.uid
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] px-4 py-2.5 rounded-[18px] text-[14px] ${
                  isMe 
                    ? 'bg-brand-500 text-white rounded-br-sm' 
                    : 'bg-white border border-border text-ink rounded-bl-sm'
                }`}>
                  <p>{msg.text}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? 'text-brand-100' : 'text-ink-faint'}`}>
                    {formatTime(msg.createdAt)}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-border bg-white flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-bg border border-border rounded-full px-4 py-2.5 text-[14px] text-ink placeholder:text-ink-faint outline-none focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={!newMessage.trim() || sending}
          className="w-10 h-10 rounded-full bg-brand-500 text-white flex items-center justify-center hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}
