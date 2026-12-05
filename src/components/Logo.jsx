// The "K_" mark: a terminal-style K (stem + chevron) followed by a cursor.
function Logo({ size = 22 }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="6.25" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
      <path
        d="M8 8.5v15M18.5 8.5 11.5 16l7 7.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect className="logo-cursor" x="20.5" y="21.5" width="5.5" height="3" rx="1" fill="var(--mint-light)" />
    </svg>
  );
}

export default Logo;
