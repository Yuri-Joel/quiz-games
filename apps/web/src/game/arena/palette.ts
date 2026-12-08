// Mirrors styles/tokens.css for Phaser, which needs numbers.
export const palette = {
  ground: 0x0c091d,
  surface: 0x171232,
  surface2: 0x221b48,
  navy: 0x2b1f5c,
  line: 0x34286b,
  lineStrong: 0x5442a8,
  ink: 0xffffff,
  inkSoft: 0xc5bce8,
  inkFaint: 0x8478b5,
  suez: 0x00e5ff,
  accent: 0xffd60a,
  ok: 0x2ee59d,
  err: 0xff3b6b,
  purple: 0xa855f7,
  orange: 0xff8c1a,
};

// Vibrant arcade colours per seat so every player stands out on the arena.
export const seatColors = [
  0x00e5ff, 0xff3b6b, 0x2ee59d, 0xffd60a, 0xa855f7, 0xff8c1a, 0xff79c6, 0x38bdf8,
];

export const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
