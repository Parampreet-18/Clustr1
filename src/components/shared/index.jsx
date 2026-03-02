import clsx from 'clsx'
import { UserPlus, GraduationCap, MessageCircle } from 'lucide-react'

// ─── Verified checkmark ───────────────────────────────────────────────────────
export function VerifiedIcon({ className = '' }) {
  return (
    <span className={clsx('inline-flex items-center justify-center w-[15px] h-[15px] bg-brand-500 rounded-full flex-shrink-0', className)}>
      <svg className="w-[9px] h-[9px] fill-white" viewBox="0 0 24 24">
        <polyline points="20 6 9 17 4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </span>
  )
}

// ─── Post type badge ──────────────────────────────────────────────────────────
const typeConfig = {
  query:   { label: 'Interested', icon: UserPlus, className: 'bg-brand-50 text-brand-500' },
  teach:   { label: 'Sharing', icon: GraduationCap, className: 'bg-[#E6F9F2] text-success' },
  discuss: { label: 'Discussion', icon: MessageCircle, className: 'bg-[#FFF0EA] text-warn' },
  learn:   { label: 'Interested', icon: UserPlus, className: 'bg-[#F0EAFF] text-[#7C4DFF]'},
}

export function PostTypeBadge({ type }) {
  const cfg = typeConfig[type] ?? typeConfig.discuss
  const Icon = cfg.icon
  return (
    <span className={clsx('inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-bold', cfg.className)}>
      <Icon size={12} />
      {cfg.label}
    </span>
  )
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ src, alt = '', size = 44, rounded = 'rounded-[13px]', className = '' }) {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={clsx('object-cover border-2 border-border flex-shrink-0', rounded, className)}
      style={{ width: size, height: size }}
    />
  )
}

// ─── Nav badge ────────────────────────────────────────────────────────────────
export function NavBadge({ count, variant = 'red' }) {
  const colors = {
    red:   'bg-danger text-white',
    green: 'bg-success text-white',
    blue:  'bg-brand-500 text-white',
  }
  return (
    <span className={clsx('ml-auto px-2 py-0.5 rounded-full text-[11px] font-bold min-w-[22px] text-center', colors[variant])}>
      {count}
    </span>
  )
}

// ─── Generic icon button ──────────────────────────────────────────────────────
export function IconButton({ onClick, className = '', children }) {
  return (
    <button
      onClick={onClick}
      className={clsx('flex items-center justify-center rounded-xl transition-colors duration-150 text-ink-muted hover:bg-bg hover:text-ink', className)}
    >
      {children}
    </button>
  )
}