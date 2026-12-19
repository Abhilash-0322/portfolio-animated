const glide = "cubic-bezier(.45,0,.15,1)";
const reveal = "cubic-bezier(.24,.84,.28,1)";

// Measure the real layout so the pointers trace the type, controls and orbit
// correctly even when words wrap and the mobile page stacks vertically.
export function runSwarm(
  root: HTMLElement,
  replay: boolean,
  finish: () => void,
) {
  const timeline: Animation[] = [];
  const guides: HTMLElement[] = [];
  const base = root.getBoundingClientRect();
  const player = document.querySelector("audio");
  const speed =
    player && !player.paused
      ? (8 * 60000) / Number(player.dataset.bpm) / 3850
      : replay
        ? 1.25
        : 1;
  const animate = (
    node: Element,
    frames: Keyframe[],
    start: number,
    duration: number,
    easing = glide,
  ) => {
    const a = node.animate(frames, {
      duration: duration * speed,
      delay: start * speed,
      fill: "both",
      easing,
    });
    timeline.push(a);
    return a;
  };
  const cursors = root.querySelectorAll<HTMLElement>(".agent");
  const tasks = [
    [
      ["first", 80, 750],
      ["role", 1090, 750],
      ["actions", 2230, 710],
    ],
    [
      ["last", 390, 740],
      ["bio", 1460, 820],
      ["social", 2530, 500],
    ],
    [
      ["available", 270, 650],
      ["art", 1130, 1880],
    ],
    [["art", 520, 2380]],
  ] as const;
  const revealed = new Set<string>();
  const artRect = root
    .querySelector('[data-part="art"]')!
    .getBoundingClientRect();
  cursors.forEach((cursor, index) => {
    const end = cursor.getBoundingClientRect();
    const frames: Keyframe[] = [];
    const pose = (x: number, y: number, t: number, angle = 0) =>
      frames.push({
        transform:
          "translate3d(" +
          (x - end.x) +
          "px," +
          (y - end.y) +
          "px,0) rotate(" +
          angle +
          "deg)",
        offset: t / 3850,
        easing: glide,
      });
    pose(
      base.x + base.width * (index % 2 ? 0.88 : 0.36),
      base.y + base.height * (index > 1 ? 0.78 : 0.22),
      0,
      -14,
    );
    for (const [id, start, duration] of tasks[index]) {
      const target = root.querySelector<HTMLElement>(
        '[data-part="' + id + '"]',
      )!;
      const rect = id === "art" ? artRect : target.getBoundingClientRect();
      const art = id === "art";
      const reverse = index === 3;
      const left = rect.left + (art ? rect.width * 0.18 : -4);
      const right = rect.right - (art ? rect.width * 0.18 : 0);
      const top = rect.top + (art ? rect.height * 0.23 : -4);
      const bottom = rect.bottom - (art ? rect.height * 0.23 : -4);
      pose(reverse ? right : left, reverse ? bottom : top, start, -10);
      pose(reverse ? left : right, reverse ? top : bottom, start + duration, 8);
      if (revealed.has(id)) continue;
      revealed.add(id);
      const box = document.createElement("i");
      box.className = "guide";
      Object.assign(box.style, {
        left: left - base.x + "px",
        top: top - base.y + "px",
        width: right - left + "px",
        height: bottom - top + "px",
        color: getComputedStyle(cursor).color,
      });
      box.dataset.measure =
        Math.round(right - left) + " × " + Math.round(bottom - top);
      root.appendChild(box);
      guides.push(box);
      animate(
        box,
        [
          { opacity: 0, transform: "scale(.04,.1)" },
          { opacity: 0.85, offset: 0.18 },
          { opacity: 0.8, transform: "scale(1)", offset: 0.78 },
          { opacity: 0, transform: "scale(1)" },
        ],
        start,
        duration + 210,
      );
      animate(
        target,
        art
          ? [
              { opacity: 0.02, transform: "scale(.31) rotate(-28deg)" },
              { opacity: 1, transform: "none" },
            ]
          : [
              { opacity: 0, clipPath: "inset(-20% 100% -20% -4%)" },
              { opacity: 1, clipPath: "inset(-20% -4% -20% -4%)" },
            ],
        start,
        duration,
        art ? reveal : glide,
      );
    }
    pose(end.x, end.y, 3850);
    animate(cursor, frames, 0, 3850, "linear");
  });
  const bar = root.querySelector(".build-meter")!;
  const progress = animate(
    bar,
    [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    0,
    3850,
    "linear",
  );
  progress.onfinish = finish;
  return () => {
    progress.onfinish = null;
    timeline.forEach((a) => a.cancel());
    guides.forEach((box) => box.remove());
  };
}
