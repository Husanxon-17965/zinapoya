// Speaking line icons (guide 7.1): 24×24, 2 px stroke, rounded ends, colour = the text colour
// around it (currentColor). Never emoji. <SpIcon name="mic" size={18} />
// Icon-only buttons must carry their own name (aria-label); the icon itself is hidden from screen readers.
const PATHS = {
  mic: 'M12 2.5a3 3 0 0 0-3 3V12a3 3 0 0 0 6 0V5.5a3 3 0 0 0-3-3ZM19 10.5a7 7 0 0 1-14 0M12 17.5V21M8.5 21h7',
  play: 'M7 4.5v15a1 1 0 0 0 1.5.86l12.2-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z',
  pause: 'M8 4.5v15M16 4.5v15',
  stop: 'M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  search: 'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  filter: 'M4 6h16M7 12h10M10 18h4',
  dice: 'M6 3.5h12A2.5 2.5 0 0 1 20.5 6v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5ZM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01',
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z',
  sun: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z',
  flame: 'M12 21.5c-3.9 0-7-2.8-7-6.6 0-3.2 2.1-5.3 3.7-7 .3 1.8 1.2 3 2.3 3.6C11 8 12.3 5 15 2.5c.2 3 1.6 4.6 2.8 6.1 1 1.3 2.2 2.9 2.2 5.4 0 4-3.3 7.5-8 7.5Z',
  sparkle: 'M12 3.5l1.9 5.1a2 2 0 0 0 1.2 1.2l5.1 1.9-5.1 1.9a2 2 0 0 0-1.2 1.2L12 19.9l-1.9-5.1a2 2 0 0 0-1.2-1.2l-5.1-1.9 5.1-1.9a2 2 0 0 0 1.2-1.2L12 3.5ZM19 2.5v3M20.5 4h-3',
  chat: 'M20.5 12a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1-4.4A8.5 8.5 0 1 1 20.5 12Z',
  game: 'M6.5 11h4M8.5 9v4M15 12h.01M17.5 10h.01M7.5 5.5h9a4.5 4.5 0 0 1 4.4 5.4l-1 5.2a2.4 2.4 0 0 1-4.3 1L14 15h-4l-1.6 2.1a2.4 2.4 0 0 1-4.3-1l-1-5.2A4.5 4.5 0 0 1 7.5 5.5Z',
  book: 'M4 19.5V5a2 2 0 0 1 2-2h13.5v14H6a2 2 0 0 0-2 2.5ZM4 19.5A2 2 0 0 0 6 21.5h13.5V17',
  podium: 'M9 21V10h6v11M3 21v-7h6M15 21v-9h6v9M2 21h20M12 3.5l.9 1.8 2 .3-1.45 1.4.35 2L12 8.1 10.2 9l.35-2-1.45-1.4 2-.3.9-1.8Z',
  'trending-up': 'M3 17l6-6 4 4 8-8M15 7h6v6',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3.2 2',
  image: 'M5 3.5h14A1.5 1.5 0 0 1 20.5 5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5ZM9 10.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5ZM20.5 15.5l-5-5L5 20.5',
  scale: 'M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0L5 7ZM19 7l-3 7a3.5 3.5 0 0 0 6 0l-3-7ZM12 3l-1.5 1.5M12 3l1.5 1.5',
  speaker: 'M11 5 6.5 9H3.5v6h3L11 19V5ZM15.5 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  download: 'M12 3.5v12M7 10.5l5 5 5-5M4 20.5h16',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4.5V11h-6.5',
  target: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM12 12h.01',
  bookmark: 'M6.5 3.5h11v17L12 16.5l-5.5 4v-17Z',
  lock: 'M6 10.5h12a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 18 20.5H6A1.5 1.5 0 0 1 4.5 19v-7A1.5 1.5 0 0 1 6 10.5ZM8 10.5V7a4 4 0 0 1 8 0v3.5',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  wave: 'M3 12h1.5M7 8v8M10.5 5v14M14 9v6M17.5 7v10M21 12h-1',
  pen: 'M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3ZM14.5 7.5l3 3',
  home: 'M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10',
  school: 'M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9ZM6.5 11v4.5c1.5 1.6 3.4 2.5 5.5 2.5s4-.9 5.5-2.5V11M21.5 9v5',
  monitor: 'M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 15V6A1.5 1.5 0 0 1 4 4.5ZM8.5 20.5h7M12 16.5v4',
  users: 'M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM22 20v-1.5a4 4 0 0 0-3-3.87M16 3.63a3.5 3.5 0 0 1 0 6.75',
  leaf: 'M5 19c0-8 5-14 15-14 0 10-6 15-13 15a6 6 0 0 1-2-.3M5 19c3-4 6-6.5 10-8.5',
  heart: 'M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20Z',
  briefcase: 'M4 7.5h16A1.5 1.5 0 0 1 21.5 9v9.5A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 4 7.5ZM8.5 7.5V6A1.5 1.5 0 0 1 10 4.5h4A1.5 1.5 0 0 1 15.5 6v1.5M2.5 13h19',
  building: 'M4 20.5V8l5-3.5V20.5M9 20.5V3.5h11v17M2.5 20.5h19M12.5 8h1M16 8h1M12.5 12h1M16 12h1M12.5 16h1M16 16h1M6 11.5h.5M6 15h.5',
  utensils: 'M7 3v7.5M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 10.5V21M17.5 21V3c-2.5 1.5-3.5 4-3.5 7v3.5h3.5',
  user: 'M20 21v-1.5a4.5 4.5 0 0 0-4.5-4.5h-7A4.5 4.5 0 0 0 4 19.5V21M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  alert: 'M12 8.5v4.5M12 16.5h.01M10.3 3.9 2.4 17.5a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
};

export const SP_ICONS = Object.keys(PATHS);

export default function SpIcon({ name, size = 20, className = '', strokeWidth = 2, title }) {
  const d = PATHS[name];
  if (!d) return null;
  // Dots ("M8.5 8.5h.01") need a round cap a bit wider than the line to show.
  return (
    <svg
      className={`sp-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}
