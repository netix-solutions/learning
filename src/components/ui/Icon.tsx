import type { ReactNode } from 'react';

/** One icon family for the whole app: 24px grid, 2.25px round strokes. */
const ICONS = {
  home: <path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19Z" />,
  bolt: <path d="M13 3 5 13.5h6L10.5 21 19 10.5h-6Z" />,
  bulb: <path d="M9.5 17.5h5M10.5 21h3M8.7 14.2a6 6 0 1 1 6.6 0c-.5.4-.8 1-.8 1.6v1.7h-5v-1.7c0-.6-.3-1.2-.8-1.6Z" />,
  gift: <path d="M4 9h16v4H4zM5.5 13v7.5h13V13M12 9v11.5M12 9H8.5a2.5 2.5 0 1 1 2.4-3.2L12 9Zm0 0h3.5a2.5 2.5 0 1 0-2.4-3.2L12 9Z" />,
  world: <path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM3.5 12h17M12 3.5c4.6 4.8 4.6 12.2 0 17-4.6-4.8-4.6-12.2 0-17Z" />,
  map: <path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20ZM9 4v13.5M15 6.5V20" />,
  sound: <path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5ZM16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />,
  music: <path d="M9 17.5V6l10-2v11.5M9 17.5a2.75 2.25 0 1 1-5.5 0 2.75 2.25 0 0 1 5.5 0ZM19 15.5a2.75 2.25 0 1 1-5.5 0 2.75 2.25 0 0 1 5.5 0Z" />,
  musicOff: <path d="M9 17.5V10M9 6l10-2v9M9 17.5a2.75 2.25 0 1 1-5.5 0 2.75 2.25 0 0 1 5.5 0ZM4 3.5l16.5 17" />,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" />,
  retry: <path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 3.5v4h-4" />,
  dots: <path d="M6 12h.01M12 12h.01M18 12h.01" strokeWidth="3.5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  pencil: <path d="M4.5 19.5 5.6 15 16 4.6a2 2 0 0 1 2.9 0l.5.5a2 2 0 0 1 0 2.9L9 18.4ZM13.8 6.8l3.4 3.4" />,
  minus: <path d="M5 12h14" />,
  right: <path d="M5 12h14M13 6l6 6-6 6" />,
  left: <path d="M19 12H5M11 6l-6 6 6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  lock: <path d="M6 10.5h12V20H6zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />,
  shield: <path d="M12 3.5 19 6v5.5c0 4.3-2.8 7.4-7 9-4.2-1.6-7-4.7-7-9V6ZM9 12l2.2 2.2L15.2 10" />,
  card: <path d="M3.5 6h17v12.5h-17zM3.5 10.5h17M7 15h3" />,
  user: <path d="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5a7.5 7.5 0 0 1 15 0" />,
  users: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M15.5 4.3a3.5 3.5 0 0 1 0 6.4M18 14.5c2.1.9 3.5 2.9 3.5 5.5" />,
  smile: <path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM8.5 14c1.6 2.4 5.4 2.4 7 0M9.2 9.5h.01M14.8 9.5h.01" />,
  chart: <path d="M5 20v-6M12 20V5M19 20v-9.5" strokeWidth="3" />,
  clock: <path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2" />,
  target: <path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 12h.01" />,
  book: <path d="M12 6.5v13M12 6.5C10 4.7 7 4.3 3.5 4.8v13c3.5-.5 6.5-.1 8.5 1.7 2-1.8 5-2.2 8.5-1.7v-13C17 4.3 14 4.7 12 6.5Z" />,
  phone: <path d="M7.5 3h9v18h-9zM11 18h2" />,
  qr: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5M20 14v2.5M14 20h2.5M20 20h.01" />,
  mail: <path d="M3.5 6h17v12.5h-17zM4 7l8 6 8-6" />,
  heart: <path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20Z" />,
  star: <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8Z" />,
  eye: <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
  help: <path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM9.6 9.5c.3-3 4.9-2.8 4.9 0 0 1.9-2.5 1.9-2.5 3.7M12 16.5h.01" />,
  exit: <path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>;
}
