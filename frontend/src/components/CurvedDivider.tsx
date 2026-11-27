interface CurvedDividerProps {
  className?: string;
  flip?: boolean;
}

export default function CurvedDivider({ className = '', flip = false }: CurvedDividerProps) {
  if (flip) {
    // Bottom divider: starts lower on the left (y=26), curves up to y=6, then straight horizontal across
    return (
      <div className={`w-full overflow-hidden leading-none select-none ${className}`} aria-hidden="true">
        <svg
          viewBox="0 0 1440 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-7"
          preserveAspectRatio="none"
        >
          <path
            d="M 0 25 C 35 25, 75 6, 140 6 L 1440 6"
            stroke="#2563eb"
            strokeWidth="1.25"
            strokeOpacity="0.4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    );
  }

  // Top divider: starts higher on the left (y=5), curves down to y=23, then straight horizontal across
  return (
    <div className={`w-full overflow-hidden leading-none select-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1440 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-7"
        preserveAspectRatio="none"
      >
        <path
          d="M 0 5 C 35 5, 75 23, 140 23 L 1440 23"
          stroke="#2563eb"
          strokeWidth="1.25"
          strokeOpacity="0.4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
