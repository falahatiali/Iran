/* Small line icons for the action rows. Drawn on a 24-grid with the current text colour; decorative (the buttons carry labels). */
import type { ReactNode } from 'react'

const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
const I = ({ children, filled }: { children: ReactNode; filled?: boolean }) => <svg {...base} fill={filled ? 'currentColor' : 'none'}>{children}</svg>

export const ReplyIcon = () => <I><path d="M20 12c0 3.9-3.6 7-8 7-1.2 0-2.3-.2-3.3-.6L4 20l1.3-3.7C4.5 15.1 4 13.6 4 12c0-3.9 3.6-7 8-7s8 3.1 8 7Z" /></I>
/** a pomegranate-bud heart: the classic heart with a small crown (the site's «انار») */
export const LikeIcon = ({ on }: { on?: boolean }) => <I filled={on}><path d="M12 20.5S4 15.3 4 9.6A4.3 4.3 0 0 1 8.3 5.3c1.5 0 2.8.7 3.7 1.9.9-1.2 2.2-1.9 3.7-1.9A4.3 4.3 0 0 1 20 9.6c0 5.7-8 10.9-8 10.9Z" /></I>
export const BookmarkIcon = ({ on }: { on?: boolean }) => <I filled={on}><path d="M6.5 4h11a1 1 0 0 1 1 1v15l-6.5-4-6.5 4V5a1 1 0 0 1 1-1Z" /></I>
export const LinkIcon = () => <I><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" /></I>
export const MoreIcon = () => <svg {...base} fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
export const BellIcon = () => <I><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15L6 17ZM10 21a2 2 0 0 0 4 0" /></I>
export const FlagIcon = () => <I><path d="M5 21V4m0 0h11l-2 4 2 4H5" /></I>
export const TrashIcon = () => <I><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" /></I>
export const EyeOffIcon = () => <I><path d="M3 3l18 18M10.6 6.1A9 9 0 0 1 12 6c5 0 8.5 4 9.5 6a14 14 0 0 1-2.7 3.5M6.5 7.5C4.6 8.9 3.3 10.7 2.5 12c1 2 4.5 6 9.5 6 1.5 0 2.8-.3 4-.9" /></I>
export const PageIcon = () => <I><path d="M7 3h7l5 5v13H7zM14 3v5h5" /></I>
export const BackIcon = () => <I><path d="M9 5l7 7-7 7" /></I>
