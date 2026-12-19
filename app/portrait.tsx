import { useEffect, useRef } from "react";

// Coordinates are in the original 1200 × 1599 photograph. Keep the silhouette
// separate from the print screen and the paths crossing in front of the shirt.
const silhouette =
  "M412 858L426 767 429 677Q434 636 449 622L481 605 494 601 512 577 520 571 516 550Q488 553 488 533L489 521 486 515 489 505 486 501 490 486Q477 485 483 472L494 450 490 432 485 414 483 402Q483 390 492 389L490 386 498 386Q506 379 518 377L541 373Q559 372 568 363L568 369 577 360 575 365 588 358 586 363 596 360 593 364Q610 364 618 376L619 374 625 382Q632 391 633 401L638 417 635 443 630 468 621 488 615 519 633 528 656 530 666 539 682 573 698 583Q723 588 733 645L750 736 778 870Z";

const rings = [
  "M50 435 C-80 405 178 245 429 156 C685 65 754 143 576 287 C410 419 110 474 50 435Z",
  "M121 91 C218 28 494 242 563 404 C637 579 427 566 215 369 C94 256 55 134 121 91Z",
  "M77 489 C-32 397 135 219 377 125 C569 51 702 93 641 229 C553 425 170 567 77 489Z",
];
function Star({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <path
      fill="currentColor"
      transform={"translate(" + x + " " + y + ") scale(" + size + ")"}
      d="M0-18C1-2 2-1 13 0 2 1 1 2 0 18-1 2-2 1-13 0-2-1-1-2 0-18Z"
    />
  );
}
const grains = Array.from({ length: 470 }, (_, i) => {
  const r = (n: number) =>
    Math.abs(Math.sin(i * 39.25 + n * 731.2) * 521.52) % 1;
  return (
    <circle
      key={i}
      cx={Math.round(700 * r(42))}
      cy={Math.round(600 * r(6))}
      r={(0.2 + r(1) * 0.87).toFixed(2)}
      fill="currentColor"
      opacity={r(20).toFixed(2)}
    />
  );
});
export function Portrait() {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = frame.current!;
    function lean(e: PointerEvent) {
      if (e.pointerType !== "mouse" || node.closest(".still,.assembling"))
        return;
      node.style.setProperty(
        "--shift-x",
        ((e.clientX / innerWidth - 0.5) * 18).toFixed(1) + "px",
      );
      node.style.setProperty(
        "--shift-y",
        ((e.clientY / innerHeight - 0.5) * 14).toFixed(1) + "px",
      );
    }
    window.addEventListener("pointermove", lean);
    return () => window.removeEventListener("pointermove", lean);
  }, []);
  return (
    <div
      className="portrait"
      ref={frame}
      role="img"
      aria-label="Black and white portrait of Abhilash Maurya surrounded by fine orbital lines"
    >
      <svg aria-hidden="true" viewBox="0 0 700 600" className="sky">
        <g opacity=".65">{grains}</g>
        {rings.map((d, i) => (
          <path
            key={i}
            data-orbit={i}
            d={d}
            pathLength="1"
            fill="none"
            stroke="currentColor"
            strokeWidth={i === 1 ? 0.8 : 1}
            opacity={[0.64, 0.46, 0.24][i]}
          />
        ))}
        <g className="glints">
          <Star x={134} y={86} size={1.24} />
          <Star x={567} y={117} size={0.7} />
          <Star x={103} y={336} size={0.6} />
          <Star x={487} y={496} size={0.85} />
        </g>
      </svg>
      <div className="print" data-build="photo">
        <svg aria-hidden="true" viewBox="0 0 700 600">
          <defs>
            <clipPath id="profile">
              <path d={silhouette} />
            </clipPath>
            <pattern
              id="screen"
              width="3.15"
              height="3.15"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(32)"
            >
              <circle r=".87" cx="1.575" cy="1.575" fill="black" />
            </pattern>
          </defs>
          <g
            transform="translate(356 70) scale(1.44) translate(-575 -350)"
            clipPath="url(#profile)"
          >
            <image
              href="/abhilash.jpeg"
              width="1200"
              height="1599"
              style={{ filter: "grayscale(1) contrast(1.36) brightness(.93)" }}
            />
            <rect
              x="395"
              y="330"
              width="400"
              height="520"
              fill="url(#screen)"
              opacity=".48"
            />
          </g>
        </svg>
      </div>
      <svg aria-hidden="true" viewBox="0 0 700 600" className="foreground">
        <g className="threads">
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              fill="none"
              stroke="currentColor"
              strokeWidth={i === 0 ? 1.15 : 0.52}
              opacity={i === 0 ? 1 : 0.47}
              d={
                "M49 435 C" +
                (110 + i * 3) +
                " " +
                (474 + i * 5) +
                " 410 " +
                (419 - i * 3) +
                " 576 287 Q653 224 655 172"
              }
            />
          ))}
        </g>
        <Star x={176} y={445} size={1.24} />
        <Star x={575} y={288} />
        <Star x={618} y={375} size={0.45} />
        <circle className="satellite" r="3.5" fill="currentColor">
          <animateMotion dur="18s" repeatCount="indefinite" path={rings[0]} />
        </circle>
      </svg>
      <div className="reticle" data-build="frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
