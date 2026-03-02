import { NavLink, useNavigate } from 'react-router-dom'
import {
  Home, Users, Calendar, PlayCircle, Image,
  GraduationCap, BookOpen, Sparkles, ShoppingBag, FolderOpen, ChevronRight, Menu,
  Monitor, Globe, Cake, Palette, Code, Target, Box
} from 'lucide-react'
import clsx from 'clsx'
import { likedPages } from '@/data/mockData'
import { Avatar, NavBadge, VerifiedIcon } from '@/components/shared'
import { useAuth } from '@/context/AuthContext'
import { useEffect, useState, useRef } from 'react'
import { getUserStats } from '@/lib/db'

const mainNav = [
  { to: '/feed',     icon: Home,        label: 'Feed' },
  { to: '/explore',  icon: Users,        label: 'Friends' },
  { to: '/videos',   icon: PlayCircle,   label: 'Watch Videos' },
  { to: '/photos',   icon: Image,        label: 'Photos' },
]

const learnTeachNav = [
  { to: '/teaching',  icon: GraduationCap, label: 'I\'m Teaching',   badge: 3,  badgeVariant: 'green' },
  { to: '/learning',  icon: BookOpen,       label: 'I\'m Learning'   },
  { to: '/matches',   icon: Sparkles,       label: 'Matches',        badge: 5,  badgeVariant: 'blue'  },
  { to: '/market',    icon: ShoppingBag,    label: 'Marketplace'    },
  { to: '/files',     icon: FolderOpen,     label: 'Files',          badge: 7   },
]

function SectionLabel({ children, collapsed }) {
  if (collapsed) return null
  return (
    <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-ink-faint px-2.5 pt-3 pb-1">
      {children}
    </p>
  )
}

function NavItem({ to, icon: Icon, label, badge, badgeVariant, collapsed }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 px-3 py-[10px] rounded-xl text-[14px] font-semibold transition-all duration-150 group relative',
          isActive
            ? 'bg-brand-50 text-brand-500 font-bold'
            : 'text-ink-muted hover:bg-white hover:text-ink hover:shadow-card',
          collapsed && 'justify-center px-2'
        )
      }
    >
      {({ isActive }) => (
        <>
          <span className={clsx(
            'w-8 h-8 rounded-[9px] flex items-center justify-center transition-all flex-shrink-0',
            isActive ? 'bg-brand-500 text-white' : 'text-ink-muted group-hover:bg-bg'
          )}>
            <Icon size={17} />
          </span>
          {!collapsed && (
            <>
              {label}
              {badge && <NavBadge count={badge} variant={badgeVariant ?? 'red'} />}
            </>
          )}
          {collapsed && badge && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger text-white text-[10px] rounded-full flex items-center justify-center">
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

export default function LeftSidebar() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ followers: 0, following: 0, posts: 0 })
  const [width, setWidth] = useState(240)
  const [isDragging, setIsDragging] = useState(false)
  const sidebarRef = useRef(null)
  const dragHandleRef = useRef(null)

  useEffect(() => {
    if (user?.uid) {
      getUserStats(user.uid).then(setStats)
    }
  }, [user])

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return
      const newWidth = Math.max(80, Math.min(400, e.clientX))
      setWidth(newWidth)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging])

  const handleMouseDown = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const collapsed = width < 120

  if (!user) return null

  const displayName = profile?.displayName ?? user.displayName ?? 'User'
  const handle = profile?.username ? `@${profile.username}` : user.email
  const photoURL = profile?.photoURL ?? user.photoURL ?? `https://api.dicebear.com/7.x/notionists/svg?seed=${user.uid}&backgroundColor=b6e3f4`

  const formatCount = (num) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`
    return num
  }

  const goToProfile = () => navigate('/profile')

  return (
    <>
      <aside 
        ref={sidebarRef}
        className={clsx(
          'hidden md:flex flex-col px-1 py-5 sticky top-[60px] h-[calc(100vh-60px)] overflow-y-auto scrollbar-hide gap-1 transition-all duration-75 z-40',
          isDragging && 'transition-none select-none'
        )}
        style={{ width: `${width}px` }}
      >
        {/* Profile Mini Card */}
        <div 
          onClick={goToProfile}
          className={clsx(
            'bg-white border border-border rounded-card shadow-card mb-3 cursor-pointer hover:shadow-hover transition-shadow',
            collapsed ? 'p-2 flex justify-center' : 'p-4'
          )}
        >
          <div className={clsx('flex items-center gap-3', collapsed && 'flex-col')}>
            <Avatar src={photoURL} alt={displayName} size={collapsed ? 36 : 44} rounded="rounded-[12px]" />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-[14.5px] text-ink flex items-center gap-1 hover:text-brand-500 transition-colors truncate">
                  {displayName}
                  {profile?.verified && <VerifiedIcon />}
                </p>
                <p className="text-[12px] text-ink-faint mt-0.5 truncate">{handle}</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <div className="grid grid-cols-3 divide-x divide-border border-t border-border pt-3 mt-4">
              {[
                { label: 'Followers',  val: formatCount(stats.followers) },
                { label: 'Following', val: formatCount(stats.following) },
                { label: 'Posts',     val: formatCount(stats.posts) },
              ].map(s => (
                <div 
                  key={s.label} 
                  onClick={(e) => { e.stopPropagation(); navigate('/profile') }}
                  className="text-center px-1 cursor-pointer group"
                >
                  <p className="font-display font-extrabold text-[15px] text-ink group-hover:text-brand-500 transition-colors">{s.val}</p>
                  <p className="text-[10.5px] text-ink-faint mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main Nav */}
        <SectionLabel collapsed={collapsed}>Main</SectionLabel>
        {mainNav.map(n => <NavItem key={n.to} {...n} collapsed={collapsed} />)}

        {/* Learn & Teach Nav */}
        <SectionLabel collapsed={collapsed}>Learn & Teach</SectionLabel>
        {learnTeachNav.map(n => <NavItem key={n.to} {...n} collapsed={collapsed} />)}

        {/* Liked Pages */}
        <SectionLabel collapsed={collapsed}>Pages You Like</SectionLabel>
        {!collapsed && likedPages.map(p => {
          const iconMap = {
            'Monitor': Monitor,
            'Globe': Globe,
            'Cake': Cake,
            'Palette': Palette,
            'Code': Code,
            'Target': Target,
            'Box': Box
          }
          const IconComponent = iconMap[p.icon]
          return (
            <button key={p.id} className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white transition-colors group text-left">
              <span className="w-8 h-8 rounded-[9px] flex items-center justify-center text-[15px] flex-shrink-0" style={{ background: p.bg }}>
                {IconComponent && <IconComponent size={18} />}
              </span>
              <span className="text-[13px] font-semibold text-ink-muted group-hover:text-ink">{p.name}</span>
            </button>
          )
        })}
        {!collapsed && (
          <button className="flex items-center gap-1 px-3 mt-1 text-[12.5px] font-semibold text-brand-500 hover:underline">
            View All <ChevronRight size={13} />
          </button>
        )}
      </aside>

      {/* Drag Handle - 3 Lines - Fixed Position */}
      <div
        ref={dragHandleRef}
        onMouseDown={handleMouseDown}
        className={clsx(
          'hidden md:flex fixed top-[72px] w-8 h-8 rounded-full cursor-col-resize items-center justify-center z-50',
          isDragging && 'cursor-col-resize'
        )}
        style={{ left: `${width - 14}px` }}
      >
        <div className={clsx(
          'flex flex-col gap-1 p-1.5 rounded-full transition-all',
          'bg-white shadow-md border border-border',
          isDragging && 'bg-brand-50 border-brand-500',
          'opacity-100'
        )}>
          <div className="w-4 h-[3px] bg-ink-muted rounded-full" />
          <div className="w-4 h-[3px] bg-ink-muted rounded-full" />
          <div className="w-4 h-[3px] bg-ink-muted rounded-full" />
        </div>
      </div>
    </>
  )
}