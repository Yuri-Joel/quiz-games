import type { TokenKind } from "./highlight";

// Mirrors the CSS tokens in styles/tokens.css. PixiJS needs numbers, not CSS
// variables, so the values live here too.
export const codeTheme = {
  background: 0x071a33,
  gutter: 0x4a5d78,
  lineHover: 0x0e2a4f,
  lineSelected: 0x0b4f9c,
  lineCorrect: 0x2fa36b,
  lineWrong: 0xd9483b,
  blank: 0xf2a900,
  watermark: 0xf4f1ea,
  tokens: {
    keyword: 0x8cb8f0,
    string: 0xf2a900,
    number: 0x5cc48d,
    comment: 0x6f819b,
    blank: 0xf2a900,
    plain: 0xf4f1ea,
  } satisfies Record<TokenKind, number>,
};
