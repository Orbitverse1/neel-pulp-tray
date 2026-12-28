/**
 * Static, dependency-free illustration of the 30-cell egg tray.
 *
 * Used as the poster / no-WebGL / reduced-motion fallback everywhere the 3D
 * scene would otherwise sit. It is drawn, not photographed - the site never
 * presents an illustration as a real factory photo.
 */
export default function TrayArt({
  filled = false,
  eggs,
  className = "",
  label,
}: {
  filled?: boolean;
  /** How many cells hold an egg (0-30). Defaults to all when `filled`. */
  eggs?: number;
  className?: string;
  label?: string;
}) {
  const rows = 5;
  const cols = 6;
  const pitchX = 44;
  const pitchY = 40;
  const padX = 40;
  const padY = 38;
  const width = padX * 2 + (cols - 1) * pitchX;
  const height = padY * 2 + (rows - 1) * pitchY;
  const total = rows * cols;
  const eggCount = eggs ?? (filled ? total : 0);

  const cells = [];
  let index = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = padX + c * pitchX;
      const cy = padY + r * pitchY;
      cells.push(
        <g key={`${r}-${c}`}>
          {/* cup */}
          <ellipse cx={cx} cy={cy} rx={16.5} ry={15} fill="url(#cup)" />
          <ellipse cx={cx} cy={cy - 1.2} rx={13.4} ry={11.8} fill="#b9a488" opacity="0.5" />
          {index < eggCount && (
            <g>
              <ellipse cx={cx} cy={cy + 0.5} rx={11.6} ry={9.2} fill="rgba(58,49,37,0.22)" />
              <ellipse cx={cx} cy={cy - 2.4} rx={10.4} ry={12.6} fill="url(#egg)" />
              <ellipse cx={cx - 3.2} cy={cy - 6.4} rx={2.9} ry={4.2} fill="#fffaf0" opacity="0.75" />
            </g>
          )}
        </g>
      );
      index++;
    }
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role={label ? "img" : "presentation"}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id="sheet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0cfb2" />
          <stop offset="100%" stopColor="#c9b391" />
        </linearGradient>
        <radialGradient id="cup" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#a68f6f" />
          <stop offset="72%" stopColor="#c3ad8c" />
          <stop offset="100%" stopColor="#d9c8ab" />
        </radialGradient>
        <radialGradient id="egg" cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fdf8ec" />
          <stop offset="62%" stopColor="#f2e6cf" />
          <stop offset="100%" stopColor="#ddcbb0" />
        </radialGradient>
        <filter id="trayShadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#3a3125" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* pulp sheet with the scalloped flange */}
      <g filter="url(#trayShadow)">
        <rect x="8" y="8" width={width - 16} height={height - 16} rx="26" fill="url(#sheet)" />
        <rect
          x="8"
          y="8"
          width={width - 16}
          height={height - 16}
          rx="26"
          fill="none"
          stroke="#a08a6b"
          strokeOpacity="0.55"
          strokeWidth="2"
        />
        {cells}
      </g>
    </svg>
  );
}
