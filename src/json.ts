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

import { parseTree, type Node } from "jsonc-parser";
export function summaries(doc: string) {
  const result: { at: number; label: string }[] = [];
  const root = parseTree(doc);
  if (!root) return result;
  function visit(node: Node) {
    if (node.type !== "array" && node.type !== "object") return;
    const list = node.children ?? [];
    const values =
      node.type === "array" ? list : list.map((entry) => entry.children![1]);
    const count = values.filter((v) => v.type === "object").length;
    const label =
      node.type === "array"
        ? list.length + " 项 · 数组内对象数 " + count
        : list.length + " 字段 · 直接子对象数 " + count;
    result.push({ at: node.offset + (list.length ? 1 : node.length), label });
    values.forEach(visit);
  }
  visit(root);
  return result;
}
