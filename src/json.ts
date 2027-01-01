import {
  format as edits,
  applyEdits,
  createScanner,
  SyntaxKind,
} from "jsonc-parser";
export function format(s: string, n: number) {
  return applyEdits(
    s,
    edits(s, undefined, { insertSpaces: true, tabSize: n, eol: "\n" }),
  ).trim();
}
export function compress(s: string) {
  const scanner = createScanner(s, true);
  let result = "";
  while (scanner.scan() !== SyntaxKind.EOF)
    result += s.slice(scanner.getTokenOffset(), scanner.getPosition());
  return result;
}
