import CodeMirror from "@uiw/react-codemirror";
import { EditorView } from "@codemirror/view";
import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { json } from "@codemirror/lang-json";
import { sql } from "@codemirror/lang-sql";
import { html } from "@codemirror/lang-html";
import { xml } from "@codemirror/lang-xml";
import { css } from "@codemirror/lang-css";
import { yaml } from "@codemirror/lang-yaml";
import { useMemo } from "react";
const langs = { json, sql, html, xml, css, yaml };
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
}: {
  value: string;
  change?: (s: string) => void;
  lang: string;
  dark: boolean;
}) {
  const extensions = useMemo(() => {
    const fn = langs[lang as keyof typeof langs];
    return [EditorView.lineWrapping, colors, ...(fn ? [fn()] : [])];
  }, [lang]);
  return (
    <CodeMirror
      className="editor"
      height="100%"
      theme={dark ? "dark" : "light"}
      extensions={extensions}
      value={value}
      onChange={change}
      readOnly={!change}
      placeholder={change ? "在此输入或粘贴内容…" : "等待处理…"}
      basicSetup={{
        foldGutter: false,
        highlightActiveLine: !!change,
        highlightActiveLineGutter: false,
        highlightSelectionMatches: false,
        autocompletion: false,
        syntaxHighlighting: false,
      }}
    />
  );
}
