export type TokenKind = "keyword" | "string" | "number" | "comment" | "blank" | "plain";

export interface Token {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "default",
  "delete",
  "do",
  "else",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "let",
  "new",
  "null",
  "of",
  "return",
  "static",
  "super",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "typeof",
  "undefined",
  "var",
  "void",
  "while",
  "yield",
]);

// One regex with a named group per token kind. Order matters: comments and
// strings must win over anything that could appear inside them.
const TOKEN = new RegExp(
  [
    String.raw`(?<comment>\/\/.*$)`,
    String.raw`(?<string>"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|` + "`(?:[^`\\\\]|\\\\.)*`)",
    String.raw`(?<blank>___)`,
    String.raw`(?<number>\b\d[\d_]*(?:\.\d+)?n?\b)`,
    String.raw`(?<word>[A-Za-z_$][\w$]*)`,
  ].join("|"),
  "g",
);

export function highlightLine(line: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;

  for (const match of line.matchAll(TOKEN)) {
    const index = match.index;
    if (index > last) tokens.push({ kind: "plain", text: line.slice(last, index) });

    const groups = match.groups ?? {};
    const text = match[0];
    if (groups.comment) tokens.push({ kind: "comment", text });
    else if (groups.string) tokens.push({ kind: "string", text });
    else if (groups.blank) tokens.push({ kind: "blank", text });
    else if (groups.number) tokens.push({ kind: "number", text });
    else tokens.push({ kind: KEYWORDS.has(text) ? "keyword" : "plain", text });

    last = index + text.length;
  }

  if (last < line.length) tokens.push({ kind: "plain", text: line.slice(last) });
  return tokens;
}
