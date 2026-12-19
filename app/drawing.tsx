export function DrawingFrame({ rounded = 10 }: { rounded?: number }) {
  return (
    <svg className="drawing-frame" aria-hidden="true">
      <rect
        data-act="curve"
        data-frame=""
        width="100%"
        height="100%"
        rx={rounded}
        pathLength="1"
      />
    </svg>
  );
}

export function DrawingRule() {
  return (
    <svg
      className="drawing-rule"
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path data-act="curve" d="M0 .5 H1" pathLength="1" />
    </svg>
  );
}
