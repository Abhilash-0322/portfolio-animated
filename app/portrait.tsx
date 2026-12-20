"use client";

import { useEffect, useRef } from "react";

const width = 540;
const height = 720;

export function Portrait() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const context = surface.getContext("2d");
    if (!context) return;

    const color = document.createElement("canvas");
    const sketch = document.createElement("canvas");
    color.width = sketch.width = width;
    color.height = sketch.height = height;
    const colorContext = color.getContext("2d", { willReadFrequently: true })!;
    const sketchContext = sketch.getContext("2d")!;
    const image = new Image();
    let progress = 1;
    let ready = false;

    function paint() {
      if (!ready) return;
      surface.dataset.painting = progress < 1 ? "true" : "false";
      context!.clearRect(0, 0, width, height);
      if (progress >= 1) {
        context!.drawImage(color, 0, 0);
        return;
      }
      const sketchProgress = Math.min(1, progress / 0.62);
      const colorProgress = Math.max(0, (progress - 0.62) / 0.38);
      drawPass(sketch, sketchProgress);
      drawPass(color, colorProgress);
    }

    // Each pass follows the same alternating horizontal strokes as the cursor.
    function drawPass(source: HTMLCanvasElement, amount: number) {
      if (!amount) return;
      const rows = 48;
      const rowHeight = height / rows;
      const completed = Math.floor(amount * rows);
      const fraction = amount * rows - completed;
      if (completed) {
        const h = Math.min(height, completed * rowHeight);
        context!.drawImage(source, 0, 0, width, h, 0, 0, width, h);
      }
      if (completed < rows && fraction > 0) {
        const w = width * fraction;
        const x = completed % 2 ? width - w : 0;
        const y = completed * rowHeight;
        context!.drawImage(source, x, y, w, rowHeight, x, y, w, rowHeight);
      }
    }

    function update(event: Event) {
      progress = (event as CustomEvent<number>).detail;
      paint();
    }

    image.onload = () => {
      colorContext.drawImage(image, 0, 0, width, height);
      const monochrome = colorContext.getImageData(0, 0, width, height);
      const pixels = monochrome.data;
      const drawing = sketchContext.createImageData(width, height);
      const gray = new Float32Array(width * height);
      for (let i = 0; i < gray.length; i++) {
        const luminance =
          pixels[i * 4] * 0.299 +
          pixels[i * 4 + 1] * 0.587 +
          pixels[i * 4 + 2] * 0.114;
        gray[i] = luminance;
        pixels[i * 4] = pixels[i * 4 + 1] = pixels[i * 4 + 2] = Math.round(luminance);
      }
      colorContext.putImageData(monochrome, 0, 0);
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = y * width + x;
          const gx =
            -gray[i - width - 1] +
            gray[i - width + 1] -
            2 * gray[i - 1] +
            2 * gray[i + 1] -
            gray[i + width - 1] +
            gray[i + width + 1];
          const gy =
            -gray[i - width - 1] -
            2 * gray[i - width] -
            gray[i - width + 1] +
            gray[i + width - 1] +
            2 * gray[i + width] +
            gray[i + width + 1];
          const ink = Math.min(255, Math.max(0, Math.hypot(gx, gy) * 1.3));
          drawing.data[i * 4] =
            drawing.data[i * 4 + 1] =
            drawing.data[i * 4 + 2] =
              238;
          drawing.data[i * 4 + 3] = ink;
        }
      }
      sketchContext.putImageData(drawing, 0, 0);
      ready = true;
      surface.dataset.ready = "true";
      paint();
    };
    surface.addEventListener("portrait-paint", update);
    image.src = "/Abhilash.jpeg";
    return () => {
      image.onload = null;
      surface.removeEventListener("portrait-paint", update);
    };
  }, []);

  return (
    <div className="portrait">
      <div className="print" data-build="photo">
        <canvas
          ref={canvas}
          width={width}
          height={height}
          role="img"
          aria-label="Abhilash Maurya"
        />
      </div>
      <div className="reticle" data-build="frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
