/* The game's own small line drawings, so nothing on the page leans on emoji (which every phone draws differently). */
import type { ReactNode } from 'react'

const I = ({ children, className, size = 20 }: { children: ReactNode; className?: string; size?: number }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)

export const SoundOnIcon = () => <I><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></I>
export const SoundOffIcon = () => <I><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" /><path d="m16 9.5 5 5m0-5-5 5" /></I>
export const FlameIcon = ({ size = 18 }: { size?: number }) => <I size={size}><path d="M12 3c.6 3.4 4.8 5.4 4.8 10a4.8 4.8 0 0 1-9.6 0c0-1.8.8-3 1.8-4 .2 1.6 1 2.3 1.8 2.5C10.4 8.5 10.6 5.5 12 3Z" fill="currentColor" fillOpacity=".25" /></I>
export const StarIcon = ({ size = 18 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5 14.3 7.4 19.4 4.6 16.6 9.7 22.5 12 16.6 14.3 19.4 19.4 14.3 16.6 12 22.5 9.7 16.6 4.6 19.4 7.4 14.3 1.5 12 7.4 9.7 4.6 4.6 9.7 7.4Z" /></svg>
export const ShareIcon = () => <I><path d="M12 15V4m0 0L8 8m4-4 4 4" /><path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13" /></I>
export const ImageIcon = () => <I><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><circle cx="9" cy="10" r="1.6" /><path d="m5 18 5-4.5 3.5 3 2.5-2 3.5 3.5" /></I>
export const BookIcon = () => <I><path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Zm0 0v13" /></I>
export const CheckIcon = ({ size = 16 }: { size?: number }) => <I size={size}><path d="m5 12.5 4.5 4.5L19 7.5" /></I>
export const CrossIcon = ({ size = 16 }: { size?: number }) => <I size={size}><path d="m6.5 6.5 11 11m0-11-11 11" /></I>
/** points along the time strip: the past is at the right of a Persian line, the future at the left */
export const LaterIcon = ({ size = 16 }: { size?: number }) => <I size={size}><path d="M19 12H5m0 0 5-5m-5 5 5 5" /></I>
export const EarlierIcon = ({ size = 16 }: { size?: number }) => <I size={size}><path d="M5 12h14m0 0-5-5m5 5-5 5" /></I>
