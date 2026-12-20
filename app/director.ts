import { cursorConfig } from "./cursor.config";

// One playback clock for lettering, crop handles, guide lines and SVG paths.
// The last tight sequence of low hits in the reference is about 560 ms apart.
const beat = 560;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (x: number) => x * x * (3 - 2 * x);
type BuildNode = HTMLElement | SVGGeometryElement;
type Point = { x: number; y: number };
type Target = "type" | "crop" | "paint" | "place" | "curve" | "stamp" | "copy";
type Task = {
  node: BuildNode;
  tool: Target;
  from: number;
  to: number;
  lane: number;
};
type Run = {
  tick: (time: number) => boolean;
  clear: (complete?: boolean) => void;
};
export interface Director {
  start: () => void;
  skip: () => void;
  dispose: () => void;
  settings: (speed: number, paused: boolean, still: boolean) => void;
}
const shapes = {
  arrow: '<path d="M2 2 9 25 12.6 14 24 11Z"/>',
  type: '<path d="M8 3Q14 3 14 8V20Q14 25 8 25M20 3Q14 3 14 8M14 20Q14 25 20 25" fill="none" stroke="currentColor" stroke-width="2"/>',
  crop: '<path d="M1 14H27 M14 1V27" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  curve:
    '<path d="M2 2 7 18 16 22 21 17 17 7Z M3 3 11 11"/><circle cx="11" cy="11" r="2" fill="#151515"/>',
  copy: '<path d="M2 2 8 24 12 14 24 10Z"/><path d="M20 16V26M15 21H25" stroke="currentColor" stroke-width="2"/>',
};
type Shape = keyof typeof shapes;
function hand(layer: HTMLElement, index: number) {
  const cursor = document.createElement("div");
  cursor.className = "pointer";
  cursor.innerHTML =
    '<svg viewBox="0 0 28 28" width="25" height="25" fill="currentColor" stroke="#141414" stroke-width="1.3" stroke-linejoin="round"></svg><span></span>';
  const svg = cursor.querySelector("svg")!;
  const label = cursor.querySelector("span")!;
  const box = document.createElement("div");
  box.className = "measure";
  box.innerHTML = "<i></i><i></i><i></i><i></i><small></small>";
  const pulse = document.createElement("i");
  pulse.className = "press";
  const ghost = document.createElement("div");
  ghost.className = "ghost";
  layer.append(cursor, box, pulse, ghost);
  let current: Shape | undefined;
  return {
    set(pos: Point, shape: Shape, opacity: number, activity: string) {
      if (current !== shape) {
        svg.innerHTML = shapes[shape];
        current = shape;
      }
      const offset = shape === "type" || shape === "crop" ? 12 : 2;
      cursor.style.transform =
        "translate3d(" + (pos.x - offset) + "px," + (pos.y - offset) + "px,0)";
      cursor.style.opacity = String(opacity);
      cursor.classList.toggle("flip", pos.x > innerWidth - 125);
      cursor.classList.toggle("above", pos.y > innerHeight - 50);
      const caption = "0" + (index + 1) + " / " + activity;
      if (label.textContent !== caption) label.textContent = caption;
    },
    clone(source: HTMLElement, dest: DOMRect, p: number) {
      const a = source.getBoundingClientRect();
      if (!ghost.childElementCount) {
        const duplicate = source.cloneNode(true) as HTMLElement;
        duplicate.removeAttribute("href");
        duplicate.removeAttribute("data-build");
        duplicate.classList.remove("pending", "placed");
        duplicate.removeAttribute("style");
        ghost.append(duplicate);
      }
      const x = a.x + (dest.x - a.x) * p,
        y = a.y + (dest.y - a.y) * p - 19 * Math.sin(p * Math.PI);
      ghost.style.transform = "translate(" + x + "px," + y + "px)";
      ghost.style.opacity = String(p === 1 ? 0 : 0.7);
      return { x: x + a.width / 2, y: y + a.height / 2 };
    },
    click(pos: Point, p: number) {
      pulse.style.opacity = String(0.85 * (1 - p));
      pulse.style.transform =
        "translate(" +
        (pos.x - 17) +
        "px," +
        (pos.y - 17) +
        "px) scale(" +
        (0.2 + p) +
        ")";
    },
    box(r: DOMRect, p: number, opacity: number, copy: boolean) {
      const w = Math.max(1, Math.round(r.width * p)),
        h = Math.max(1, Math.round(r.height * p));
      Object.assign(box.style, {
        opacity: String(opacity),
        transform: "translate(" + r.left + "px," + r.top + "px)",
        width: w + "px",
        height: h + "px",
      });
      box.querySelector("small")!.textContent =
        (copy ? "Duplicate · " : "") + w + " × " + h;
    },
    hide() {
      cursor.style.opacity = box.style.opacity = pulse.style.opacity = "0";
    },
    clear() {
      cursor.remove();
      pulse.remove();
      box.remove();
      ghost.remove();
    },
  };
}

// Measure individual glyphs before changing the text. A locked block size keeps
// downstream controls still, even during a line return or a deliberate pause.
function letterpress(node: HTMLElement) {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const lines: { source: Text; original: string; start: number }[] = [];
  const range = new Range(),
    bounds = node.getBoundingClientRect();
  const keys: { x: number; y: number; at: number }[] = [];
  let length = 0,
    clock = 0,
    previousY = 0,
    typed = -1;
  while (walker.nextNode()) {
    const source = walker.currentNode as Text;
    lines.push({ source, original: source.data, start: length });
    for (let i = 0; i < source.length; i++) {
      range.setStart(source, i);
      range.setEnd(source, i + 1);
      const r = range.getBoundingClientRect();
      const y = r.top + r.height * 0.5 - bounds.top;
      if (i && Math.abs(y - previousY) > 10) clock += 3;
      previousY = y;
      clock +=
        0.8 +
        Math.sin(i * 377) * 0.24 +
        (/[,\.]/.test(source.data[i]) ? 0.9 : 0);
      keys.push({ x: r.right - bounds.x, y, at: clock });
      length++;
    }
  }
  node.style.width = node.offsetWidth + "px";
  node.style.height = node.offsetHeight + "px";
  return (progress: number) => {
    const n =
      progress === 1
        ? keys.length
        : keys.filter((k) => k.at <= progress * clock).length;
    if (n !== typed) {
      for (const { source, original, start } of lines)
        source.data = original.slice(0, Math.max(0, n - start));
      // A partially typed word can still fit on the preceding line. Track
      // the live glyph instead of jumping the I-beam ahead of the line break.
      const tail = lines.findLast((line) => line.source.length > 0)?.source;
      if (tail && n) {
        range.setStart(tail, tail.length - 1);
        range.setEnd(tail, tail.length);
        const glyph = range.getBoundingClientRect(),
          current = node.getBoundingClientRect();
        keys[n - 1].x = glyph.right - current.left;
        keys[n - 1].y = glyph.top + glyph.height / 2 - current.top;
      }
      typed = n;
    }
    if (progress === 1) {
      node.style.removeProperty("width");
      node.style.removeProperty("height");
    }
    return n ? keys[n - 1] : { x: 0, y: keys[0]?.y ?? bounds.height / 2 };
  };
}
function bend(start: Point, target: Point, p: number, side: number) {
  const dx = target.x - start.x,
    dy = target.y - start.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const arc =
    (side * 4 * p * (1 - p) * Math.min(86, distance * 0.22)) / distance;
  return { x: start.x + dx * p + arc * dy, y: start.y + dy * p - arc * dx };
}
function perform(
  layer: HTMLElement,
  plan: Task[],
  guide?: (p: number) => void,
): Run {
  const length = Math.max(...plan.map((t) => t.to)) + 0.8;
  const lanes = Array.from(new Set(plan.map((t) => t.lane))).map((index) => {
    const pointer = hand(layer, index);
    const jobs = plan
      .filter((t) => t.lane === index)
      .sort((a, b) => a.from - b.from);
    let origin = {
      x: innerWidth * [0.1, 0.88, 0.61, 0.31, 0.96, 0.74][index],
      y: innerHeight * [0.58, 0.58, 0.08, 0.16, 0.35, 0.94][index],
    };
    const items = jobs.map(({ from, to, tool, node }, i) => {
      const path = tool === "curve" ? (node as SVGGeometryElement) : null;
      const total = path?.getTotalLength() || 0;
      const onLine = (p: number) => {
        const v = path!
          .getPointAtLength(total * p)
          .matrixTransform(path!.getScreenCTM()!);
        return { x: v.x, y: v.y };
      };
      let write: ReturnType<typeof letterpress> | undefined;
      let done = false;
      const restore = (complete = true) => {
        if (done) return;
        done = true;
        write?.(1);
        if (tool === "paint") {
          node
            .querySelector("canvas")
            ?.dispatchEvent(new CustomEvent("portrait-paint", { detail: 1 }));
        }
        for (const key of [
          "opacity",
          "clip-path",
          "stroke-dasharray",
          "stroke-dashoffset",
          "transform",
          "filter",
        ])
          node.style.removeProperty(key);
        node.classList.remove("pending");
        if (complete) node.classList.add("placed");
      };
      node.classList.add("pending");
      const travel = Math.min((to - from) * 0.45, i ? 0.86 : 1.1);
      return {
        from,
        to,
        restore,
        move(time: number) {
          if (done) return;
          const r = node.getBoundingClientRect();
          const mid = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
          const p = clamp((time - from - travel) / (to - from - travel));
          const q = ease(p);
          const stamp = tool === "stamp";
          const type = tool === "type";
          const duplicate =
            tool === "copy"
              ? (node.previousElementSibling as HTMLElement)
              : null;
          const source = duplicate?.getBoundingClientRect();
          const start = source
            ? {
                x: source.x + source.width / 2,
                y: source.y + source.height / 2,
              }
            : path
              ? onLine(0)
              : stamp
                ? mid
                : {
                    x: r.x,
                    y: type
                      ? r.y +
                        Math.min(
                          r.height / 2,
                          parseFloat(getComputedStyle(node).lineHeight) / 2 ||
                            15,
                        )
                      : r.y,
                  };
          const fade = clamp((time - from) * 4);
          const activity = {
            type: "Type",
            crop: "Crop",
            paint: "Sketch",
            place: "Frame",
            curve: "Path",
            stamp: "Place",
            copy: "Clone",
          }[tool];
          if (time < from + travel) {
            pointer.set(
              bend(
                origin,
                start,
                ease((time - from) / travel),
                index % 2 ? -1 : 1,
              ),
              "arrow",
              i ? 1 : fade,
              activity,
            );
            return;
          }
          let point = start,
            shape: Shape = "arrow";
          node.style.opacity = "1";
          pointer.click(start, clamp((time - from - travel) * 1.95));
          if (tool === "paint") {
            const canvas = node.querySelector("canvas")!;
            canvas.dispatchEvent(
              new CustomEvent("portrait-paint", { detail: q }),
            );
            const phase = q < 0.62 ? q / 0.62 : (q - 0.62) / 0.38;
            const row = Math.min(47, Math.floor(phase * 48));
            const fraction = phase * 48 - row;
            point = {
              x: r.left + r.width * (row % 2 ? 1 - fraction : fraction),
              y: r.top + (r.height * (row + 0.5)) / 48,
            };
            shape = "curve";
            pointer.box(r, 1, 0.35 * (1 - p), false);
          } else if (type) {
            write ??= letterpress(node as HTMLElement);
            const key = write(p);
            point = { x: r.left + key.x + 3, y: r.top + key.y };
            shape = "type";
          } else if (path) {
            shape = "curve";
            point = onLine(q);
            path.style.strokeDasharray = "1";
            path.style.strokeDashoffset = String(1 - q);
          } else if (duplicate) {
            const slide = ease(clamp(p / 0.6));
            const replace = clamp((p - 0.6) / 0.4);
            shape = "copy";
            point = pointer.clone(duplicate, r, slide);
            node.style.opacity = String(slide === 1 ? 1 : 0.02);
            if (slide === 1) {
              shape = "type";
              write ??= letterpress(node as HTMLElement);
              const key = write(replace);
              point = { x: r.x + key.x + 2, y: r.top + r.height / 2 };
            }
            pointer.box(r, 1, replace > 0 ? 0.5 * (1 - replace) : 0, true);
          } else if (stamp) {
            node.style.clipPath = "circle(" + q * 80 + "% at 50% 50%)";
            point = { x: mid.x + q * 7, y: mid.y - q * 6 };
          } else {
            shape = "crop";
            const box = tool === "crop" ? ease(clamp(p * 1.65)) : q;
            point = { x: r.left + r.width * box, y: r.top + r.height * box };
            pointer.box(r, box, clamp((1 - p) * 6), tool === "copy");
            if (tool === "crop") {
              const scan = ease(clamp((p - 0.24) / 0.76));
              node.style.clipPath = "inset(0 0 " + (1 - scan) * 100 + "% 0)";
              node.style.filter = "grayscale(1) blur(" + (1 - scan) * 3 + "px)";
              if (p > 0.64) point = { x: r.right, y: r.top + r.height * scan };
            } else
              node.style.clipPath =
                "inset(0 " + (1 - q) * 100 + "% " + (1 - q) * 100 + "% 0)";
          }
          pointer.set(point, shape, 1, tool === "paint" && q >= 0.62 ? "Color" : activity);
          if (time >= to) {
            origin = point;
            restore();
          }
        },
      };
    });
    let current = 0;
    return {
      tick(time: number) {
        while (current < items.length && time >= items[current].to) {
          items[current].move(items[current].to);
          current++;
        }
        const task = items[current];
        if (task && time >= task.from) {
          task.move(time);
          return;
        }
        if (current) {
          const exit = clamp((time - items[current - 1].to) / 0.78);
          pointer.set(
            { x: origin.x + ease(exit) * 32, y: origin.y - ease(exit) * 29 },
            "arrow",
            1 - exit,
            "Done",
          );
        } else pointer.hide();
      },
      clear(complete: boolean) {
        items.forEach((t) => t.restore(complete));
        pointer.clear();
      },
    };
  });
  return {
    tick(ms) {
      const t = ms / beat;
      lanes.forEach((l) => l.tick(t));
      guide?.(clamp(t / length));
      return t >= length;
    },
    clear(complete = true) {
      lanes.forEach((l) => l.clear(complete));
    },
  };
}

function opening(root: HTMLElement) {
  const tasks: Task[] = [];
  function assign(
    key: string,
    tool: Target,
    lane: number,
    from: number,
    to: number,
  ) {
    const node = root.querySelector<HTMLElement>('[data-build="' + key + '"]')!;
    tasks.push({ node, tool, lane, from, to });
  }
  // A solo pickup, a pause, then overlapping entrances. Times are in beats.
  assign("first", "type", 0, 0, 3.7);
  assign("last", "type", 0, 3.8, 7.15);
  assign("role", "type", 1, 2.9, 7.5);
  assign("frame", "place", 2, 3.4, 6.45);
  assign("photo", "paint", 2, 6.45, 15.8);
  assign("bio", "type", 0, 7.6, 14.2);
  assign("work", "type", 1, 11.7, 14.15);
  assign("contact", "copy", 1, 14.5, 16.6);
  assign("resume", "type", 3, 7.7, 9.45);
  assign("building", "type", 5, 0.15, 1.55);
  assign("skip-label", "type", 5, 1.58, 2.85);
  root.querySelectorAll<HTMLElement>("[data-build=nav]").forEach((node, i) => {
    if (node.offsetWidth)
      tasks.push({
        node,
        lane: 3,
        from: 1.5 + i * 1.22,
        to: 2.7 + i * 1.22,
        tool: "type",
      });
  });
  root.querySelectorAll<HTMLElement>(".foot .socials a").forEach((node, i) =>
    tasks.push({
      node,
      lane: 5,
      from: 11 + i * 1.25,
      to: 12.15 + i * 1.25,
      tool: "stamp",
    }),
  );
  return tasks;
}

export function direct(root: HTMLElement, finish: () => void): Director {
  const layer = root.querySelector<HTMLElement>(".layer")!;
  const bar = root.querySelector<HTMLElement>(".progress i");
  const output = root.querySelector("output");
  const header = root.querySelector("header")!;
  let speed: number = cursorConfig.defaultSpeed;
  let paused = false;
  let still = false;
  let ended = false;
  let raf = 0;
  let last = 0;
  let openingRun: Run | undefined;
  let elapsed = 0;
  const sectionRuns = new Map<
    number,
    { node: BuildNode; run: Run; time: number }
  >();
  const visible = new Set<BuildNode>();
  const observed = new WeakSet<BuildNode>();

  function finishOpening() {
    if (ended) return;
    openingRun?.clear();
    openingRun = undefined;
    root.style.removeProperty("--exposure");
    ended = true;
    finish();
  }

  function inView(node: BuildNode) {
    if (!root.contains(node) || !visible.has(node)) return false;
    const rect = node.getBoundingClientRect();
    if (header.contains(node)) return rect.width > 0 && rect.height > 0;
    return rect.bottom > header.offsetHeight && rect.top < innerHeight;
  }

  function framesReady(node: BuildNode) {
    let panel = node.closest("[data-draw-panel]");
    while (panel) {
      const frame = panel.querySelector(
        ":scope > [data-frame], :scope > .drawing-frame > [data-frame]",
      );
      if (frame && frame !== node && !frame.classList.contains("placed"))
        return false;
      panel = panel.parentElement?.closest("[data-draw-panel]") ?? null;
    }
    return true;
  }

  function fillAvailableLanes() {
    const ready = [...visible]
      .filter(
        (node) =>
          !node.matches(".placed, .pending") &&
          inView(node) &&
          framesReady(node),
      )
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1,
      );
    const laneCount = innerWidth <= 720 ? 3 : 5;
    for (let lane = 0; lane < laneCount; lane++) {
      if (sectionRuns.has(lane)) continue;
      const node = ready.shift();
      if (!node) break;
      const tool = node.dataset.act as Target;
      const from = lane * 0.15;
      const duration =
        tool === "type"
          ? Math.max(1.45, 0.9 + (node.textContent?.trim().length ?? 0) / 24)
          : tool === "curve" && node.matches("[data-frame]")
            ? node.closest(".terminal-chip, .flow-node")
              ? 1.15
              : 3.1
            : 2.25;
      const task = { node, tool, from, to: from + duration, lane };
      sectionRuns.set(lane, { node, run: perform(layer, [task]), time: 0 });
    }
  }

  function clearSectionRuns(complete: boolean) {
    sectionRuns.forEach(({ run }) => run.clear(complete));
    sectionRuns.clear();
  }

  function draw(now: number) {
    raf = 0;
    const step = last ? Math.min(80, now - last) * speed : 0;
    last = now;
    if (paused || still) return;

    if (openingRun) {
      if (openingRun.tick((elapsed += step))) {
        finishOpening();
        wake();
      }
    } else if (ended) {
      for (const [lane, active] of sectionRuns) {
        if (!inView(active.node)) {
          active.run.clear(false);
          sectionRuns.delete(lane);
        } else if (active.run.tick((active.time += step))) {
          active.run.clear();
          sectionRuns.delete(lane);
        }
      }
      fillAvailableLanes();
    }
    if (openingRun || sectionRuns.size) wake();
  }

  function wake() {
    if (!raf && !paused && !still) raf = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const node = entry.target as BuildNode;
      if (entry.isIntersecting) visible.add(node);
      else visible.delete(node);
    }
    wake();
  });

  function observe(node: BuildNode) {
    if (observed.has(node)) return;
    observed.add(node);
    observer.observe(node);
  }

  const selector = "[data-act]";
  root.querySelectorAll<BuildNode>(selector).forEach(observe);
  const mutations = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return;
        if (
          (node instanceof HTMLElement || node instanceof SVGGeometryElement) &&
          node.matches(selector)
        )
          observe(node);
        node.querySelectorAll<BuildNode>(selector).forEach(observe);
      });
      record.removedNodes.forEach((node) => {
        if (!(node instanceof Element)) return;
        function unobserve(el: BuildNode) {
          if (root.contains(el)) return;
          observer.unobserve(el);
          visible.delete(el);
          observed.delete(el);
        }
        if (
          (node instanceof HTMLElement || node instanceof SVGGeometryElement) &&
          node.matches(selector)
        )
          unobserve(node);
        node.querySelectorAll<BuildNode>(selector).forEach(unobserve);
      });
    }
  });
  // Terminal results and responsive navigation can enter after the opening.
  mutations.observe(root, { childList: true, subtree: true });

  const skip = () => {
    finishOpening();
    clearSectionRuns(true);
    // Escape also finishes the text currently on screen.
    visible.forEach((node) => node.classList.add("placed"));
  };
  const scroll = () => {
    if (!ended && scrollY > 55) finishOpening();
    wake();
  };
  const resize = () => {
    if (openingRun) finishOpening();
    // Active text must be measured again after its line breaks change.
    clearSectionRuns(false);
    wake();
  };
  const touch = (event: Event) => {
    if (!(event.target instanceof Element)) return;
    if (
      !ended &&
      !event.target.closest(".skip-build") &&
      event.target.closest("[data-build], .menu, .skip")
    ) {
      finishOpening();
      wake();
    }
    const target = event.target.closest<HTMLElement>(
      "a[data-act], button[data-act]",
    );
    const terminalControl = event.target.closest(
      ".terminal button, .terminal input, .terminal [role=log]",
    );
    if (terminalControl) {
      const panel = terminalControl.closest("[data-draw-panel]");
      for (const [lane, active] of sectionRuns) {
        if (panel?.contains(active.node)) {
          active.run.clear();
          sectionRuns.delete(lane);
        }
      }
      panel
        ?.querySelectorAll("[data-frame]")
        .forEach((frame) => frame.classList.add("placed"));
      terminalControl
        .querySelectorAll("[data-act]")
        .forEach((item) => item.classList.add("placed"));
      wake();
    }
    if (target?.matches("a, button")) {
      for (const [lane, active] of sectionRuns) {
        if (active.node === target || target.contains(active.node)) {
          active.run.clear();
          sectionRuns.delete(lane);
        }
      }
      target.classList.add("placed");
      wake();
    }
  };
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", resize);
  root.addEventListener("focusin", touch);
  root.addEventListener("pointerdown", touch);
  return {
    start() {
      if (ended) return;
      if (!root.classList.contains("assembling") || still) {
        finishOpening();
        wake();
        return;
      }
      openingRun = perform(layer, opening(root), (p) => {
        if (bar) bar.style.transform = "scaleX(" + p + ")";
        const percent = String(Math.round(100 * p)).padStart(2, "0") + "%";
        if (output && output.textContent !== percent)
          output.textContent = percent;
        root.style.setProperty("--exposure", String(clamp((p - 0.49) * 3)));
      });
      elapsed = 0;
      last = 0;
      wake();
    },
    skip,
    settings(s, p, m) {
      if (paused !== p || still !== m) last = 0;
      speed = s;
      paused = p;
      still = m;
      if (still) skip();
      wake();
    },
    dispose() {
      ended = true;
      observer.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(raf);
      openingRun?.clear();
      clearSectionRuns(true);
      root
        .querySelectorAll(".placed")
        .forEach((el) => el.classList.remove("placed"));
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      root.removeEventListener("focusin", touch);
      root.removeEventListener("pointerdown", touch);
    },
  };
}
