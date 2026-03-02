import { useState, useRef } from 'react'
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Trash2, Send, Loader2, GraduationCap, UserPlus, Hand } from 'lucide-react'
import clsx from 'clsx'
import { Avatar, PostTypeBadge, VerifiedIcon } from '@/components/shared'
import { addComment, deletePost, createSkillNotification, createCommentNotification, createLikeNotification } from '@/lib/db'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useUserProfile } from '@/hooks/useUserProfile'

function SkillTag({ label, variant = 'default' }) {
  return (
    <span className={clsx(
      'inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold border cursor-pointer transition-all',
      variant === 'offering' && 'bg-brand-50 text-brand-500 border-brand-100',
      variant === 'seeking'  && 'bg-[#FFF0EA] text-warn border-[#FFD4BE]',
      variant === 'default'  && 'bg-bg text-ink-muted border-border hover:bg-brand-50 hover:text-brand-500',
    )}>
      {label}
    </span>
  )
}

function PostImages({ imageUrl }) {
  if (!imageUrl) return null
  return (
    <div className="mx-4 mb-3.5 rounded-2xl overflow-hidden border border-border">
      <img src={imageUrl} alt="" className="object-cover w-full max-h-[400px]" />
    </div>
  )
}

function CommentsSection({ post, user, profile }) {
  const [text, setText]       = useState('')
  const [loading, setLoading] = useState(false)

  const handleAdd = async () => {
    if (!text.trim() || !user) return
    setLoading(true)
    await addComment(post.id, {
      uid:         user.uid,
      displayName: profile?.displayName ?? user.displayName,
      photoURL:    profile?.photoURL    ?? user.photoURL,
      text,
    })
    
    // Create notification for post author (if not commenting on own post)
    if (post.author?.uid && post.author.uid !== user.uid) {
      await createCommentNotification({
        recipientId: post.author.uid,
        senderId: user.uid,
        senderName: profile?.displayName || user.displayName,
        senderPhoto: profile?.photoURL || user.photoURL,
        postId: post.id,
        postTitle: post.title || 'your post'
      })
    }
    
    setText('')
    setLoading(false)
  }

  const comments = post.comments ?? []

  return (
    <div className="px-4 pb-4 border-t border-border pt-3 flex flex-col gap-3">
      {comments.slice(-5).map(c => (
        <div key={c.id} className="flex gap-2.5">
          <Avatar src={c.photoURL} alt={c.displayName} size={30} rounded="rounded-[8px]" className="flex-shrink-0 mt-0.5" />
          <div className="bg-bg rounded-[12px] rounded-tl-sm px-3 py-2 flex-1">
            <p className="text-[12.5px] font-bold text-ink">{c.displayName}</p>
            <p className="text-[13px] text-ink-muted mt-0.5">{c.text}</p>
          </div>
        </div>
      ))}

      <div className="flex gap-2 items-center">
        <Avatar
          src={profile?.photoURL ?? user?.photoURL ?? `https://api.dicebear.com/7.x/notionists/svg?seed=${user?.uid}`}
          alt="me" size={30} rounded="rounded-[8px]"
        />
        <div className="flex-1 flex items-center gap-2 bg-bg border border-border rounded-full px-3 py-1.5 focus-within:border-brand-500 transition-colors">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleAdd()}
            placeholder="Write a comment…"
            className="flex-1 bg-transparent text-[13px] text-ink placeholder:text-ink-faint outline-none"
          />
          <button onClick={handleAdd} disabled={!text.trim() || loading} className="text-brand-500 disabled:opacity-30 transition-opacity">
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function PostCard({ post, onLike, onSave, savedPostIds = [] }) {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [showComments, setShowComments] = useState(false)
  const [menuOpen, setMenuOpen]         = useState(false)
  const [notificationSent, setNotificationSent] = useState(false)
  const [sending, setSending] = useState(false)
  
  // Fetch author profile dynamically to get current display name
  const { profile: authorProfile, loading: authorLoading } = useUserProfile(post.author?.uid)

  const isLiked    = post.likes?.includes(user?.uid)
  const isSaved    = savedPostIds.includes(post.id)
  const isAuthor   = post.author?.uid === user?.uid

  const navigateToProfile = () => {
    if (post.author?.uid) {
      navigate(`/profile/${post.author.uid}`)
    }
  }

  const timeAgo = (ts) => {
    if (!ts) return ''
    const ms   = Date.now() - (ts.toMillis ? ts.toMillis() : ts)
    const mins = Math.floor(ms / 60000)
    if (mins < 1)  return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24)  return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  }

  const ctaConfig = {
    query:   { label: 'I Can Teach This', icon: GraduationCap, className: 'border-success text-success hover:bg-[#E6F9F2]', action: 'teach' },
    teach:   { label: 'I Want to Learn',  icon: UserPlus, className: 'border-brand-500 text-brand-500 hover:bg-brand-50', action: 'learn' },
    discuss: { label: 'Join Discussion', icon: MessageCircle, className: 'border-brand-500 text-brand-500 hover:bg-brand-50', action: 'discuss' },
    learn:   { label: 'I Can Teach This', icon: GraduationCap, className: 'border-success text-success hover:bg-[#E6F9F2]', action: 'teach' },
  }[post.type] ?? { label: 'Respond', icon: Hand, className: 'border-brand-500 text-brand-500', action: 'respond' }

  const handleCTAClick = async () => {
    if (!user || isAuthor || notificationSent || sending) return
    
    setSending(true)
    try {
      // Determine notification type based on post type and action
      const notificationType = post.type === 'query' || post.type === 'learn' ? 'skill_offer' : 'skill_request'
      const message = post.type === 'query' || post.type === 'learn' 
        ? `offered to teach you ${post.skills?.[0] || 'this skill'}`
        : `wants to learn ${post.skills?.[0] || 'from you'}`
      
      await createSkillNotification({
        recipientId: post.author.uid,
        senderId: user.uid,
        senderName: profile?.displayName || user.displayName || 'User',
        senderPhoto: profile?.photoURL || user.photoURL,
        type: notificationType,
        action: message,
        target: post.title || post.skills?.[0] || 'Skill Exchange',
        postId: post.id
      })
      
      setNotificationSent(true)
    } catch (err) {
      console.error('Failed to send notification:', err)
    }
    setSending(false)
  }

  return (
    <article className={clsx(
      'bg-white border rounded-card shadow-card transition-all duration-200 hover:shadow-hover',
      post.type === 'teach' ? 'border-[#D0F0E4]' : 'border-border',
    )}>
      <div className="flex items-start gap-3 px-4 pt-4">
        <div onClick={navigateToProfile} className="cursor-pointer hover:opacity-80 transition-opacity">
          <Avatar src={post.author?.photoURL} alt={authorProfile?.displayName || 'User'} size={44} rounded="rounded-[13px]" />
        </div>
        <div className="flex-1">
          <p 
            onClick={navigateToProfile}
            className="font-display font-bold text-[15px] text-ink flex items-center gap-1.5 cursor-pointer hover:text-brand-500 transition-colors"
          >
            {authorLoading ? 'Loading...' : (authorProfile?.displayName || 'User')}
            {authorProfile?.verified && <VerifiedIcon />}
          </p>
          <p className="text-[12.5px] text-ink-faint mt-0.5 flex items-center gap-1.5">
            {authorProfile?.role && <><span>{authorProfile.role}</span><span className="w-1 h-1 rounded-full bg-ink-faint inline-block" /></>}
            <span>{timeAgo(post.createdAt)}</span>
          </p>
        </div>
        <div className="relative">
          <button onClick={() => setMenuOpen(v => !v)} className="text-ink-faint hover:bg-bg hover:text-ink-muted p-1.5 rounded-lg transition-colors">
            <MoreHorizontal size={20} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-8 bg-white border border-border rounded-xl shadow-hover z-20 py-1 min-w-[150px]">
              {isAuthor && (
                <button
                  onClick={async () => { await deletePost(post.id); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-semibold text-danger hover:bg-[#FFF0F3] transition-colors"
                >
                  <Trash2 size={15} /> Delete Post
                </button>
              )}
              <button onClick={() => setMenuOpen(false)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-semibold text-ink-muted hover:bg-bg transition-colors">
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pt-3">
        <PostTypeBadge type={post.type} />
      </div>

      <div className="px-4 pt-2.5 pb-3">
        {post.title && <h3 className="font-display font-bold text-[16px] text-ink leading-snug mb-1.5">{post.title}</h3>}
        <p className="text-[14px] text-ink-muted leading-relaxed whitespace-pre-wrap">{post.content}</p>
      </div>

      <PostImages imageUrl={post.imageUrl} />

      {(post.skills?.length > 0 || post.offering?.length > 0 || post.seeking?.length > 0) && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {post.skills?.map(s   => <SkillTag key={s} label={s} />)}
          {post.offering?.map(s => <SkillTag key={s} label={`✦ ${s}`} variant="offering" />)}
          {post.seeking?.map(s  => <SkillTag key={s} label={`↓ Wants: ${s}`} variant="seeking" />)}
        </div>
      )}

      <div className="flex items-center gap-1 px-3 py-2.5 border-t border-border">
        <button
          onClick={onLike}
          className={clsx('flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-[13px] font-semibold transition-all',
            isLiked ? 'text-danger hover:bg-[#FFF0F3]' : 'text-ink-faint hover:bg-bg hover:text-ink-muted')}
        >
          <Heart size={17} className={isLiked ? 'fill-current' : ''} />
          {post.likes?.length ?? 0}
        </button>

        <button
          onClick={() => setShowComments(v => !v)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-[13px] font-semibold text-ink-faint hover:bg-bg hover:text-ink-muted transition-all"
        >
          <MessageCircle size={17} />
          {post.comments?.length ?? 0}
        </button>

        <button className="flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-[13px] font-semibold text-ink-faint hover:bg-bg hover:text-ink-muted transition-all">
          <Share2 size={17} />
          Share
        </button>

        <button 
          onClick={handleCTAClick}
          disabled={!user || isAuthor || notificationSent || sending}
          className={clsx('ml-auto px-4 py-2 rounded-[10px] text-[13px] font-bold border-[1.5px] transition-all flex items-center gap-2', 
            ctaConfig.className,
            (notificationSent || !user || isAuthor) && 'opacity-50 cursor-not-allowed'
          )}
        >
          {sending && <Loader2 size={14} className="animate-spin" />}
          <ctaConfig.icon size={14} />
          {notificationSent ? 'Request Sent!' : ctaConfig.label}
        </button>

        <button
          onClick={onSave}
          className={clsx('p-2 rounded-[10px] transition-all', isSaved ? 'text-star' : 'text-ink-faint hover:bg-bg hover:text-star')}
        >
          <Bookmark size={18} className={isSaved ? 'fill-current' : ''} />
        </button>
      </div>

      {showComments && <CommentsSection post={post} user={user} profile={profile} />}
    </article>
  )
}