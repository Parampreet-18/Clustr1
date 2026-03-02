import { useState } from 'react'
import { X, Check, X as Close, GraduationCap, BookOpen, MessageCircle, Heart, UserPlus, Users, MessageSquare } from 'lucide-react'
import { Avatar } from '@/components/shared'
import { useNavigate } from 'react-router-dom'

const NotificationItem = ({ notification, onMarkAsRead, onAccept, onDecline }) => {
  const navigate = useNavigate()
  
  const handleProfileClick = (e) => {
    e.stopPropagation()
    // Navigate to sender's profile
    const senderId = notification.senderId || notification.uid
    if (senderId) {
      navigate(`/profile/${senderId}`)
    }
  }
  const getIcon = () => {
    switch (notification.type) {
      case 'skill_offer':
        return <GraduationCap size={16} className="text-green-500" />
      case 'skill_request':
        return <BookOpen size={16} className="text-brand-500" />
      case 'teach_match':
        return <Check size={16} className="text-success" />
      case 'learn_match':
        return <Users size={16} className="text-purple-500" />
      case 'message':
        return <MessageCircle size={16} className="text-blue-500" />
      case 'following':
        return <UserPlus size={16} className="text-brand-500" />
      case 'comment':
        return <MessageSquare size={16} className="text-blue-500" />
      case 'like':
        return <Heart size={16} className="text-red-500" />
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full" />
    }
  }

  const getIconBg = () => {
    switch (notification.type) {
      case 'skill_offer':
        return 'bg-green-100'
      case 'skill_request':
        return 'bg-brand-100'
      case 'teach_match':
        return 'bg-[#E6F9F2]'
      case 'learn_match':
        return 'bg-purple-100'
      case 'message':
        return 'bg-blue-100'
      case 'following':
        return 'bg-brand-100'
      case 'comment':
        return 'bg-blue-100'
      case 'like':
        return 'bg-red-100'
      default:
        return 'bg-gray-100'
    }
  }

  const needsAction = ['skill_offer', 'skill_request'].includes(notification.type)
  const showAvatar = ['following', 'message', 'teach_match', 'learn_match', 'comment', 'like'].includes(notification.type)

  const handleClick = () => {
    if (!notification.read) {
      onMarkAsRead(notification.id)
    }
  }

  return (
    <div 
      className={`p-3 hover:bg-gray-50 cursor-pointer transition-colors ${!notification.read ? 'bg-blue-50' : ''}`}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-1">
          {needsAction ? (
            <div className={`w-8 h-8 ${getIconBg()} rounded-full flex items-center justify-center`}>
              {getIcon()}
            </div>
          ) : showAvatar ? (
            <div onClick={handleProfileClick} className="cursor-pointer hover:opacity-80 transition-opacity">
              <Avatar src={notification.avatar} alt={notification.name} size={32} />
            </div>
          ) : (
            <div className={`w-8 h-8 ${getIconBg()} rounded-full flex items-center justify-center`}>
              {getIcon()}
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                <span 
                  className="font-semibold cursor-pointer hover:text-brand-500 transition-colors"
                  onClick={handleProfileClick}
                >
                  {notification.name}
                </span>
                <span className="text-gray-600"> {notification.action}</span>
                {notification.target && (
                  <span className="font-medium text-gray-900"> {notification.target}</span>
                )}
              </p>
              <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
              
              {needsAction && (
                <div className="flex gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onAccept(notification.id)}
                    className="px-3 py-1 bg-brand-500 text-white text-xs rounded-full hover:bg-brand-600 transition-colors"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => onDecline(notification.id)}
                    className="px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded-full hover:bg-gray-300 transition-colors"
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
            
            {!notification.read && (
              <div className="w-2 h-2 bg-brand-500 rounded-full flex-shrink-0 mt-2" />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function NotificationDropdown({ isOpen, onClose, notifications, onMarkAsRead, onAccept, onDecline, onMarkAllAsRead }) {
  const [activeTab, setActiveTab] = useState('all')

  if (!isOpen) return null

  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === 'all') return true
    if (activeTab === 'skills') return ['skill_offer', 'skill_request', 'teach_match', 'learn_match'].includes(notification.type)
    if (activeTab === 'social') return ['following', 'comment', 'like'].includes(notification.type)
    if (activeTab === 'archive') return notification.archived
    return true
  })

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="fixed top-16 right-4 w-[380px] bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
        <button 
          onClick={onClose}
          className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
        >
          <X size={18} className="text-gray-500" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {['all', 'skills', 'social'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'text-brand-500 border-b-2 border-brand-500'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
            {tab === 'all' && unreadCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-brand-500 text-white text-xs rounded-full">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="max-h-[400px] overflow-y-auto">
        {filteredNotifications.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <X size={20} className="text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">No notifications yet</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkAsRead={onMarkAsRead}
              onAccept={onAccept}
              onDecline={onDecline}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 flex items-center justify-between">
        <button
          onClick={onMarkAllAsRead}
          className="text-sm text-brand-500 hover:text-brand-600 font-medium transition-colors"
        >
          Mark all as read
        </button>
        <button className="text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors">
          See all notifications
        </button>
      </div>
    </div>
  )
}
