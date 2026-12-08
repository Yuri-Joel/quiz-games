import type { TokenKind } from "./highlight";

// Mirrors styles/tokens.css. PixiJS needs numbers, not CSS variables, so the
// values live here too.
export const codeTheme = {
  background: 0x0a1424,
  gutter: 0x5c6b82,
  lineHover: 0x0f1d33,
  lineSelected: 0x2f7de8,
  lineCorrect: 0x2e8a5c,
  lineWrong: 0xb8463d,
  blank: 0xffd866,
  watermark: 0xe8eef6,
  tokens: {
    keyword: 0xc792ea,
    string: 0x7ee7a8,
    number: 0xffb86b,
    comment: 0x5c6b82,
    blank: 0xffd866,
    plain: 0xe8eef6,
  } satisfies Record<TokenKind, number>,
};
