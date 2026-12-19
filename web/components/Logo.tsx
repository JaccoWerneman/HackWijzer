export function LogoMark({ size = 32, inverted = false }: { size?: number; inverted?: boolean }) {
  const stroke = inverted ? '#FFFFFF' : '#0F172A';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 3.2 26.5 7v8.3c0 6.6-4.3 11.4-10.5 13.5C9.8 26.7 5.5 21.9 5.5 15.3V7Z" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M21.2 10.3 17.6 17.4 10.8 21.7 14.4 14.6Z" fill="#10B981" />
      <circle cx="16" cy="16" r="1.35" fill={inverted ? '#0F172A' : '#FFFFFF'} />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark size={30} />
      <span className="logo-word">Hackwijzer</span>
    </span>
  );
}
