import { jsonTree } from "./JsonTree";
import { EditorState } from "@codemirror/state";
import { search } from "@codemirror/search";
import CodeMirror from "@uiw/react-codemirror";
import { EditorView } from "@codemirror/view";
import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { json } from "@codemirror/lang-json";
import { sql } from "@codemirror/lang-sql";
import { xml } from "@codemirror/lang-xml";
import { yaml } from "@codemirror/lang-yaml";
import { useMemo } from "react";
const langs = { json, sql, xml, yaml };
const colors = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [t.propertyName, t.attributeName], color: "var(--key)" },
    { tag: [t.string, t.attributeValue], color: "var(--string)" },
    { tag: [t.number, t.bool, t.null], color: "var(--number)" },
    { tag: [t.keyword, t.tagName], color: "var(--purple)" },
  ]),
);
export function Editor({
  value,
  change,
  lang,
  dark,
  tree = false,
}: {
  value: string;
  change?: (s: string) => void;
  lang: string;
  dark: boolean;
  tree?: boolean;
}) {
  const extensions = useMemo(() => {
    const fn = langs[lang as keyof typeof langs];
    return [
      EditorView.lineWrapping,
      colors,
      search({ top: true }),
      EditorState.phrases.of({
        Find: "查找",
        next: "下一个",
        previous: "上一个",
        all: "全部",
        "match case": "区分大小写",
        regexp: "正则",
        "by word": "全词",
        Replace: "替换",
        replace: "替换",
        "replace all": "全部替换",
        close: "关闭",
      }),
      ...(tree ? [jsonTree] : []),
      ...(fn ? [fn()] : []),
    ];
  }, [lang, tree]);
  return (
    <CodeMirror
      className={tree ? "editor tree" : "editor"}
      height="100%"
      theme={dark ? "dark" : "light"}
      extensions={extensions}
      value={value}
      onChange={change}
      readOnly={!change}
      placeholder={change ? "在此输入或粘贴内容…" : "等待处理…"}
      basicSetup={{
        foldGutter: tree,
        highlightActiveLine: !!change,
        highlightActiveLineGutter: false,
        highlightSelectionMatches: false,
        autocompletion: false,
        syntaxHighlighting: false,
      }}
    />
  );
}
