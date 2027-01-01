import { Decoration, EditorView, WidgetType } from "@codemirror/view";
import { StateField } from "@codemirror/state";
import { summaries } from "./json";

class Summary extends WidgetType {
  constructor(readonly label: string) {
    super();
  }
  eq(other: Summary) {
    return this.label === other.label;
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = "jsonCount";
    span.textContent = this.label;
    span.title =
      "仅统计当前层直接包含的对象，不递归。数组内对象在对应数组处单独统计。";
    return span;
  }
}
function annotate(doc: string) {
  return Decoration.set(
    summaries(doc).map(({ at, label }) =>
      Decoration.widget({ widget: new Summary(label), side: -1 }).range(at),
    ),
    true,
  );
}
export const jsonTree = StateField.define({
  create: (state) => annotate(state.doc.toString()),
  update: (marks, tr) =>
    tr.docChanged ? annotate(tr.newDoc.toString()) : marks,
  provide: (field) => EditorView.decorations.from(field),
});

import { parseTree, type Node } from "jsonc-parser";
import { foldEffect, unfoldAll } from "@codemirror/language";
export function expandTo(view: EditorView, levels: number) {
  unfoldAll(view);
  const root = parseTree(view.state.doc.toString());
  if (!root) return;
  const effects: ReturnType<typeof foldEffect.of>[] = [];
  function visit(node: Node, depth: number) {
    if (node.type === "property") return visit(node.children![1], depth);
    if (node.type !== "object" && node.type !== "array") return;
    if (depth === levels) {
      if (node.length > 2)
        effects.push(
          foldEffect.of({
            from: node.offset + 1,
            to: node.offset + node.length - 1,
          }),
        );
      return;
    }
    node.children?.forEach((child) => visit(child, depth + 1));
  }
  visit(root, 0);
  view.dispatch({ selection: { anchor: 0 }, effects });
  view.scrollDOM.scrollTop = 0;
}
