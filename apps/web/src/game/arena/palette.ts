// Mirrors styles/tokens.css for Phaser, which needs numbers.
export const palette = {
  ground: 0x050a14,
  surface: 0x0a1424,
  surface2: 0x0f1d33,
  navy: 0x0f2a4a,
  line: 0x172540,
  lineStrong: 0x2a3d5e,
  ink: 0xe8eef6,
  inkSoft: 0x93a3b8,
  inkFaint: 0x5c6b82,
  suez: 0x4d9bff,
  accent: 0xffd866,
  ok: 0x7ee7a8,
  err: 0xff6b5e,
};

// One colour per seat, taken from the syntax theme so the table looks like code.
export const seatColors = [
  0x4d9bff, 0xc792ea, 0x7ee7a8, 0xffb86b, 0x82aaff, 0xffd866, 0xff6b5e, 0x93a3b8,
];

export const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
