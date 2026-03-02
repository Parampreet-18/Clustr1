import { useState, useRef } from 'react'
import { Paperclip, X, ImagePlus, Loader2, UserPlus, GraduationCap, MessageCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { createPost } from '@/lib/db'
import { Avatar } from '@/components/shared'
import clsx from 'clsx'

const POST_TYPES = [
  { value: 'query',   label: 'Interested', icon: UserPlus, activeClass: 'bg-brand-50 border-brand-500 text-brand-500',  inactiveClass: 'border-brand-500 text-brand-500 hover:bg-brand-50'  },
  { value: 'teach',   label: 'Sharing', icon: GraduationCap, activeClass: 'bg-[#E6F9F2] border-success text-success',      inactiveClass: 'border-success text-success hover:bg-[#E6F9F2]'      },
  { value: 'discuss', label: 'Discussion', icon: MessageCircle, activeClass: 'bg-[#FFF0EA] border-warn text-warn',            inactiveClass: 'border-warn text-warn hover:bg-[#FFF0EA]'            },
]

export default function Composer() {
  const { user, profile } = useAuth()

  const [content,   setContent]   = useState('')
  const [title,     setTitle]     = useState('')
  const [type,      setType]      = useState('query')
  const [skillsRaw, setSkillsRaw] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [preview,   setPreview]   = useState(null)
  const [loading,   setLoading]   = useState(false)
  const [expanded,  setExpanded]  = useState(false)
  const fileRef = useRef()

  const handleImagePick = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const removeImage = () => {
    setImageFile(null)
    setPreview(null)
    fileRef.current.value = ''
  }

  const handleSubmit = async () => {
    if (!content.trim() || !user) return
    setLoading(true)
    try {
      const skills = skillsRaw.split(',').map(s => s.trim()).filter(Boolean)
      await createPost({
        author: {
          uid:         user.uid,
          displayName: profile?.displayName ?? user.displayName,
          photoURL:    profile?.photoURL    ?? user.photoURL,
          role:        profile?.role        ?? '',
          verified:    false,
        },
        content,
        title,
        type,
        skills,
        imageFile,
      })
      setContent(''); setTitle(''); setSkillsRaw('')
      setImageFile(null); setPreview(null); setExpanded(false)
    } catch (err) {
      console.error('Post failed:', err)
    }
    setLoading(false)
  }

  return (
    <div className="bg-white border-b border-border px-5 py-4">
      <div className="flex gap-3">
        <Avatar
          src={profile?.photoURL ?? user?.photoURL ?? `https://api.dicebear.com/7.x/notionists/svg?seed=${user?.uid}`}
          alt="me" size={42} rounded="rounded-[12px]"
        />
        <div className="flex-1 flex flex-col gap-2">
          {expanded && (
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Add a title (optional)…"
              className="w-full bg-bg border-[1.5px] border-border rounded-[12px] px-4 py-2.5 text-[14px] font-semibold text-ink placeholder:text-ink-faint outline-none focus:border-brand-500 focus:bg-white transition-all"
            />
          )}
          <textarea
            value={content}
            onFocus={() => setExpanded(true)}
            onChange={e => setContent(e.target.value)}
            placeholder="What's on your mind? Ask a question, share what you know, or find someone to learn from…"
            rows={expanded ? 3 : 2}
            className="w-full bg-bg border-[1.5px] border-border rounded-[14px] px-4 py-3 text-[14.5px] text-ink placeholder:text-ink-faint resize-none outline-none transition-all focus:border-brand-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,107,255,0.08)]"
          />
        </div>
      </div>

      {expanded && (
        <div className="mt-3 ml-[54px] flex flex-col gap-3">
          {preview && (
            <div className="relative w-fit">
              <img src={preview} alt="" className="h-40 rounded-xl object-cover border border-border" />
              <button onClick={removeImage} className="absolute -top-2 -right-2 w-6 h-6 bg-ink rounded-full text-white flex items-center justify-center hover:bg-danger transition-colors">
                <X size={12} />
              </button>
            </div>
          )}
          <input
            value={skillsRaw}
            onChange={e => setSkillsRaw(e.target.value)}
            placeholder="Add skill tags, comma-separated (e.g. React, Figma, Spanish)"
            className="w-full bg-bg border-[1.5px] border-border rounded-[12px] px-4 py-2.5 text-[13.5px] text-ink placeholder:text-ink-faint outline-none focus:border-brand-500 transition-all"
          />
        </div>
      )}

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border flex-wrap">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImagePick} />
        <button onClick={() => fileRef.current.click()} className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[12.5px] font-semibold text-ink-muted hover:bg-bg hover:text-ink transition-colors">
          <ImagePlus size={16} className="text-brand-500" /> Photo
        </button>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[12.5px] font-semibold text-ink-muted hover:bg-bg hover:text-ink transition-colors">
          <Paperclip size={15} className="text-brand-500" /> Attachment
        </button>

        {POST_TYPES.map(pt => (
          <button key={pt.value} onClick={() => setType(pt.value)}
            className={clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-bold border-[1.5px] transition-all', type === pt.value ? pt.activeClass : pt.inactiveClass)}>
            <pt.icon size={14} />
            {pt.label}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-2.5">
          {expanded && (
            <button onClick={() => { setExpanded(false); setContent(''); setTitle('') }} className="text-[13px] font-semibold text-ink-muted hover:text-ink transition-colors">
              Cancel
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={!content.trim() || loading}
            className="flex items-center gap-2 px-5 py-2 rounded-[11px] bg-brand-500 text-white text-[13.5px] font-bold shadow-[0_4px_12px_rgba(26,107,255,0.3)] hover:bg-brand-600 hover:-translate-y-px transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {loading ? 'Posting…' : 'Share Post'}
          </button>
        </div>
      </div>
    </div>
  )
}