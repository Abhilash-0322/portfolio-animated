// Multipliers for cursor travel, typing, and drawing throughout the page.
// 1 is Atelier's original pace. The default is always included in the controls.
export const cursorConfig = {
  defaultSpeed: 0.9,
  speedOptions: [0.5, 1, 2],
} as const;

export const cursorSpeeds: number[] = Array.from(
  new Set([cursorConfig.defaultSpeed, ...cursorConfig.speedOptions]),
).sort((a, b) => a - b);
