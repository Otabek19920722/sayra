// Sayra logotipi: sayrayotgan bulbul (scripts/make-icons.mjs bilan bir xil shakl).

export function Bird({ gold = 'var(--gold)', ink = 'var(--primary)', size = 32, class: cls }: { gold?: string; ink?: string; size?: number; class?: string }) {
  return (
    <svg class={cls} width={size} height={size * 0.75} viewBox="2 6 64 48" aria-hidden="true">
      <circle cx="41" cy="21" r="8.2" fill={gold} />
      <ellipse cx="29" cy="33" rx="16.6" ry="9.9" transform="rotate(-30 29 33)" fill={gold} />
      <path d="M19.6 38.2 5.6 47.4 10 49.6 7.6 54.4 22.9 43.4Z" fill={gold} />
      <path d="M47.6 18.4 57.2 19.4 48.2 23.4Z" fill={gold} />
      <circle cx="43.4" cy="19.4" r="1.8" fill={ink} />
      <path d="M17.5 38.2C21.5 29.5 30.5 24.6 39.6 25.6 34.4 31.6 26.6 36.4 17.5 38.2Z" fill="none" stroke={ink} stroke-width="1.9" stroke-linejoin="round" />
      <path d="M60.4 14.6a7.4 7.4 0 0 1 0 10.4" fill="none" stroke={gold} stroke-width="2.6" stroke-linecap="round" />
      <path d="M64.6 10.8a12.6 12.6 0 0 1 0 18" fill="none" stroke={gold} stroke-width="2.6" stroke-linecap="round" />
    </svg>
  );
}

/** Dumaloq burchakli belgi + "sayra" yozuvi. */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <div class="row" style={{ gap: '8px' }}>
      <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden="true">
        <rect width="72" height="72" rx="18" fill="#0B5F68" />
        <g transform="translate(5.2 8.6) scale(0.86)">
          <circle cx="41" cy="21" r="8.2" fill="#E8B84A" />
          <ellipse cx="29" cy="33" rx="16.6" ry="9.9" transform="rotate(-30 29 33)" fill="#E8B84A" />
          <path d="M19.6 38.2 5.6 47.4 10 49.6 7.6 54.4 22.9 43.4Z" fill="#E8B84A" />
          <path d="M47.6 18.4 57.2 19.4 48.2 23.4Z" fill="#E8B84A" />
          <circle cx="43.4" cy="19.4" r="1.8" fill="#0B5F68" />
          <path d="M17.5 38.2C21.5 29.5 30.5 24.6 39.6 25.6 34.4 31.6 26.6 36.4 17.5 38.2Z" fill="none" stroke="#0B5F68" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M60.4 14.6a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="#E8B84A" stroke-width="2.6" stroke-linecap="round" />
          <path d="M64.6 10.8a12.6 12.6 0 0 1 0 18" fill="none" stroke="#E8B84A" stroke-width="2.6" stroke-linecap="round" />
        </g>
      </svg>
      <span class="wordmark">sayra</span>
    </div>
  );
}

/** C · Koshin: xatam naqshi (faqat tabrik lahzalarida). */
export function Khatam({ id = 'khatam' }: { id?: string }) {
  return (
    <svg class="khatam" aria-hidden="true">
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M15 15H33V33H15Z M24 11.3 36.7 24 24 36.7 11.3 24Z M24 0V11.3 M24 36.7V48 M0 24H11.3 M36.7 24H48" fill="none" stroke="#F2CF7A" stroke-width="1" stroke-opacity="0.22" />
          <circle cx="24" cy="24" r="3" fill="none" stroke="#F2CF7A" stroke-opacity="0.22" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
