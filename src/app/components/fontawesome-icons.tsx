/**
 * Font Awesome icon shim.
 *
 * TRIMORA renders exactly one icon family: Font Awesome (loaded from
 * `@fortawesome/fontawesome-free` in styles.css). Components historically
 * imported their icons from `lucide-react`; Vite aliases `lucide-react` to this
 * module so those call sites keep their names and props while the markup that
 * reaches the DOM is a real Font Awesome glyph.
 *
 * Every export below maps a former lucide name to a Font Awesome 6 free solid
 * class. Adding a new icon means adding it here too — a missing export fails
 * loudly at build time instead of rendering nothing.
 */
import type { CSSProperties } from 'react'

type IconProps = {
  className?: string
  size?: number | string
  strokeWidth?: number
  title?: string
  'aria-label'?: string
  'aria-hidden'?: boolean
  style?: CSSProperties
  [key: string]: unknown
}

function glyph(name: string, icon: string) {
  return function FontAwesomeIcon({ className, size, style, title, ...rest }: IconProps) {
    const label = (rest['aria-label'] as string | undefined) ?? title
    const numeric =
      typeof size === 'number'
        ? size
        : typeof size === 'string' && /^\d+$/.test(size)
          ? Number(size)
          : undefined
    const merged: CSSProperties = numeric
      ? { fontSize: `${Math.max(10, Math.round(numeric * 0.95))}px`, ...style }
      : { ...style }

    return (
      <span
        className={['inline-flex shrink-0 items-center justify-center leading-none', className]
          .filter(Boolean)
          .join(' ')}
        style={merged}
        {...(label
          ? { role: 'img', 'aria-label': label }
          : { 'aria-hidden': true as const })}
      >
        <i className={`fa-solid ${icon}`} data-icon={name} />
      </span>
    )
  }
}

export const Activity = glyph('Activity', 'fa-chart-line')
export const AlertTriangle = glyph('AlertTriangle', 'fa-triangle-exclamation')
export const ArrowLeft = glyph('ArrowLeft', 'fa-arrow-left')
export const ArrowRight = glyph('ArrowRight', 'fa-arrow-right')
export const ArrowUp = glyph('ArrowUp', 'fa-arrow-up')
export const ArrowUpRight = glyph('ArrowUpRight', 'fa-arrow-up-right-from-square')
export const Bell = glyph('Bell', 'fa-bell')
export const BookOpen = glyph('BookOpen', 'fa-book-open')
export const Boxes = glyph('Boxes', 'fa-boxes-stacked')
export const Check = glyph('Check', 'fa-check')
export const CheckCircle2 = glyph('CheckCircle2', 'fa-circle-check')
export const ChevronDown = glyph('ChevronDown', 'fa-chevron-down')
export const ChevronRight = glyph('ChevronRight', 'fa-chevron-right')
export const Clock = glyph('Clock', 'fa-clock')
export const Copy = glyph('Copy', 'fa-copy')
export const CreditCard = glyph('CreditCard', 'fa-credit-card')
export const Download = glyph('Download', 'fa-download')
export const ExternalLink = glyph('ExternalLink', 'fa-arrow-up-right-from-square')
export const Eye = glyph('Eye', 'fa-eye')
export const EyeOff = glyph('EyeOff', 'fa-eye-slash')
export const Heart = glyph('Heart', 'fa-heart')
export const LayoutDashboard = glyph('LayoutDashboard', 'fa-table-columns')
export const Leaf = glyph('Leaf', 'fa-leaf')
export const Loader2 = glyph('Loader2', 'fa-spinner')
export const LockKeyhole = glyph('LockKeyhole', 'fa-lock')
export const LogOut = glyph('LogOut', 'fa-right-from-bracket')
export const Mail = glyph('Mail', 'fa-envelope')
export const MapPin = glyph('MapPin', 'fa-location-dot')
export const Maximize2 = glyph('Maximize2', 'fa-expand')
export const Menu = glyph('Menu', 'fa-bars')
export const MessageCircle = glyph('MessageCircle', 'fa-comment')
export const Minus = glyph('Minus', 'fa-minus')
export const Package = glyph('Package', 'fa-box')
export const PackageSearch = glyph('PackageSearch', 'fa-box-open')
export const PanelLeftClose = glyph('PanelLeftClose', 'fa-angles-left')
export const Pencil = glyph('Pencil', 'fa-pen')
export const Phone = glyph('Phone', 'fa-phone')
export const Plus = glyph('Plus', 'fa-plus')
export const RefreshCcw = glyph('RefreshCcw', 'fa-rotate')
export const RotateCcw = glyph('RotateCcw', 'fa-rotate-left')
export const Search = glyph('Search', 'fa-magnifying-glass')
export const Send = glyph('Send', 'fa-paper-plane')
export const Settings = glyph('Settings', 'fa-gear')
export const ShieldCheck = glyph('ShieldCheck', 'fa-shield-halved')
export const ShoppingBag = glyph('ShoppingBag', 'fa-bag-shopping')
export const SlidersHorizontal = glyph('SlidersHorizontal', 'fa-sliders')
export const Star = glyph('Star', 'fa-star')
export const Tag = glyph('Tag', 'fa-tag')
export const Trash2 = glyph('Trash2', 'fa-trash-can')
export const Truck = glyph('Truck', 'fa-truck')
export const User = glyph('User', 'fa-user')
export const UserRound = glyph('UserRound', 'fa-user')
export const Users = glyph('Users', 'fa-users')
export const X = glyph('X', 'fa-xmark')
