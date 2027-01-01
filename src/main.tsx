import { isTauri, invoke } from "@tauri-apps/api/core";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Star,
  ChevronRight,
  Moon,
  Sun,
  Copy,
  Check,
  Trash2,
  Play,
  FilePlus2,
  ClipboardPaste,
  Download,
  LockKeyhole,
  PanelLeft,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Command,
  FileUp,
  LoaderCircle,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { tools, groups } from "./catalog";
import { execute, images, dataURL } from "./execute";
import { Editor } from "./Editor";
import logo from "../logo.svg";
import "./style.css";
type Draft = { input: string; param: string; action: number; file?: File };
const init = (id: string) => {
  const tool = tools.find((t) => t.id === id)!;
  return { input: tool.sample, param: tool.initial || "", action: 0 };
};
function IconButton({
  label,
  icon: Icon,
  onClick,
  active = false,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <Button
      title={label}
      aria-label={label}
      variant="ghost"
      size="icon-sm"
      onClick={onClick}
      className={active ? "active" : ""}
    >
      <Icon />
    </Button>
  );
}
const size = (v: number) =>
  v < 1024
    ? v + " B"
    : v < 1048576
      ? (v / 1024).toFixed(1) + " KB"
      : (v / 1048576).toFixed(2) + " MB";
const mac = navigator.platform.includes("Mac");
function App() {
  const [id, select] = useState("json");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({
    json: init("json"),
  });
  const [fav, setFav] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem("favorites") || "[]"),
  );
  const [only, setOnly] = useState(false);
  const [dark, setDark] = useState(() =>
    localStorage.getItem("theme")
      ? localStorage.getItem("theme") === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [query, search] = useState("");
  const [hidden, hide] = useState(false);
  const [closed, collapse] = useState<string[]>([]);
  const [indent, spaces] = useState(2);
  const [repeat, refresh] = useState(0);
  const [result, setResult] = useState({ id: "", value: "" });
  const output = result.id === id ? result.value : "";
  const show = (value: string) => setResult({ id, value });
  const [error, report] = useState("");
  const [busy, loading] = useState(false);
  const [full, expand] = useState("");
  const [preview, view] = useState("");
  const [notice, notify] = useState("");
  const searchBox = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const t = tools.find((x) => x.id === id)!;
  const d = drafts[id];
  const { input, param, action, file } = d;
  const update = (patch: Partial<Draft>) =>
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  const image = images.includes(id),
    upload = image || id === "file",
    picture = id === "qr" || (image && id !== "img64");
  const isFormat = t.group === "格式化",
    favorite = fav.includes(id);
  const visible = tools.filter(
    (x) =>
      (!only || fav.includes(x.id)) &&
      (x.name + x.group + x.id)
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const choose = (next: string) => {
    setDrafts((prev) => (prev[next] ? prev : { ...prev, [next]: init(next) }));
    select(next);
    expand("");
    search("");
  };
  const focusSearch = () => {
    hide(false);
    setOnly(false);
    requestAnimationFrame(() => {
      searchBox.current?.focus();
      searchBox.current?.select();
    });
  };
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(fav));
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [fav, dark]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        expand("");
        search("");
      }
      if (e.metaKey || e.ctrlKey) {
        if (e.key.toLowerCase() === "k") {
          e.preventDefault();
          focusSearch();
        }
        if (e.key === "Enter") {
          e.preventDefault();
          refresh((n) => n + 1);
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(""), 1800);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    let live = true;
    view("");
    if (file && image)
      dataURL(file)
        .then((v) => live && view(v))
        .catch(() => notify("无法预览图片"));
    return () => {
      live = false;
    };
  }, [file, image]);
  useEffect(() => {
    const controller = new AbortController();
    show("");
    report("");
    loading(false);
    if (upload ? !file : !input && !(id === "time" && action === 1)) return;
    loading(true);
    const timeout = setTimeout(async () => {
      try {
        const result = await execute(
          { id, action, input, param, indent, file },
          controller.signal,
        );
        if (!controller.signal.aborted) show(result);
      } catch (e) {
        if (!controller.signal.aborted)
          report(e instanceof Error ? e.message : String(e));
      } finally {
        if (!controller.signal.aborted) loading(false);
      }
    }, 180);
    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [id, d, indent, repeat]);
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      notify("已复制到剪贴板");
    } catch {
      notify("复制失败，请手动选择文本复制");
    }
  }
  const save = async () => {
    const extension = picture
      ? output.split(";")[0].split("/")[1]
      : isFormat
        ? t.id
        : id === "jc"
          ? action
            ? "json"
            : "csv"
          : id === "jy"
            ? action
              ? "json"
              : "yaml"
            : "txt";
    if (isTauri()) {
      try {
        if (
          await invoke<boolean>("save_result", {
            extension,
            content: picture ? output.split(",")[1] : output,
            image: picture,
          })
        )
          notify("已保存");
      } catch (e) {
        notify("保存失败 " + String(e));
      }
      return;
    }
    const a = document.createElement("a");
    a.download = "ZKit-" + id + "." + extension;
    a.href = picture
      ? output
      : URL.createObjectURL(
          new Blob([output], { type: "text/plain;charset=utf-8" }),
        );
    a.click();
    if (!picture) setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const lang = (right: boolean) => {
    if (isFormat) return action === 2 && right ? "" : id;
    if (id === "jy" || id === "jc")
      return right === Boolean(action) ? "json" : id === "jy" ? "yaml" : "";
    if (id === "path" || (right && ["mock", "jwt", "regex"].includes(id)))
      return "json";
    return "";
  };
  const caption: Record<string, string> = {
    uuid: "数量 · 1–1000",
    mock: "数量 · 1–1000",
    random: "长度 · 1–4096",
    jwt: "只解码，不验证签名",
    date: "日期 · YYYY-MM-DD",
    time: "秒、毫秒或 ISO 日期",
    cron: "未来 10 次 · 本地时区",
    path: "支持基础路径，不执行脚本",
    compress: "输出 JPEG 或 WebP，体积增大时保留原图",
    jc: "扁平对象数组与带表头的 CSV",
    file: "MD5 / SHA-256 / SHA-512",
  };
  function pane(
    side: string,
    title: string,
    controls: ReactNode,
    body: ReactNode,
    meta: string,
  ) {
    if (full && full !== side) return null;
    return (
      <section>
        <header>
          <strong>{title}</strong>
          <span className="meta">{meta}</span>
          <i />
          {controls}
          <IconButton
            label={full ? "恢复双栏" : "展开" + title}
            icon={full ? Minimize2 : Maximize2}
            onClick={() => expand(full ? "" : side)}
          />
        </header>
        {body}
      </section>
    );
  }
  const clear = () => update({ input: "", file: undefined, action: 0 });
  return (
    <div className={"app " + (dark ? "dark" : "")}>
      {!hidden && (
        <aside>
          <div className="brand">
            <img src={logo} width="30" />
            ZKit
            <i />
            <IconButton
              label="只看收藏"
              icon={Star}
              active={only}
              onClick={() => setOnly(!only)}
            />
          </div>
          <label className="search">
            <Search size={16} />
            <input
              placeholder="搜索工具"
              ref={searchBox}
              value={query}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && visible[0]) choose(visible[0].id);
              }}
            />
            {query ? (
              <button onClick={() => search("")}>
                <X size={14} />
              </button>
            ) : (
              <kbd>{mac ? "⌘" : "Ctrl"} K</kbd>
            )}
          </label>
          <nav>
            {only && <small>我的收藏</small>}
            {!visible.length && (
              <p>{only ? "暂无匹配的收藏" : "没有找到工具"}</p>
            )}
            {groups.map((g) => {
              const list = visible.filter((x) => x.group === g.name);
              if (!list.length) return null;
              const shut = !query && closed.includes(g.name);
              return (
                <div key={g.name}>
                  <button
                    className="groupLabel"
                    onClick={() =>
                      collapse(
                        shut
                          ? closed.filter((x) => x !== g.name)
                          : [...closed, g.name],
                      )
                    }
                  >
                    {g.name}
                    <i />
                    {shut ? <ChevronRight /> : <ChevronDown />}
                  </button>
                  {!shut &&
                    list.map((x) => (
                      <button
                        key={x.id}
                        onClick={() => choose(x.id)}
                        className={"navItem " + (id === x.id ? "selected" : "")}
                      >
                        <x.icon />
                        {x.name}
                        <i />
                        {fav.includes(x.id) && (
                          <Star size={12} fill="currentColor" />
                        )}
                      </button>
                    ))}
                </div>
              );
            })}
          </nav>
          <div className="bottom">
            <LockKeyhole size={14} />
            本地运行
            <i />
            v0.1.0
          </div>
        </aside>
      )}
      <main>
        <div className="top">
          <IconButton
            icon={PanelLeft}
            label="切换侧栏"
            onClick={() => hide(!hidden)}
          />
          <span className="sep" />
          {t.group}
          <ChevronRight size={14} />
          <b>{t.name}</b>
          <i />
          {hidden && (
            <IconButton icon={Search} label="搜索工具" onClick={focusSearch} />
          )}
          <IconButton
            icon={Star}
            active={favorite}
            label={favorite ? "取消收藏" : "添加收藏"}
            onClick={() =>
              setFav(favorite ? fav.filter((x) => x !== id) : [...fav, id])
            }
          />
          <IconButton
            icon={dark ? Sun : Moon}
            label="切换主题"
            onClick={() => setDark(!dark)}
          />
        </div>
        <div className="workspace">
          <div className="title">
            <span>
              <t.icon size={24} />
            </span>
            <h1>{t.name}</h1>
            <i />
            {!upload && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => update(init(id))}
              >
                <FilePlus2 />
                载入示例
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={clear}>
              <Trash2 />
              清空
            </Button>
          </div>
          <div className="actions">
            {t.actions.map((name, k) => (
              <Button
                key={name}
                variant={k === action ? "default" : "outline"}
                onClick={() => {
                  if (id === "date" && k !== action)
                    update({ action: k, param: k ? "2026-02-01" : "30" });
                  else if (
                    ["jy", "jc", "url", "base64", "entity", "unicode"].includes(
                      id,
                    ) &&
                    action !== k &&
                    output
                  )
                    update({ action: k, input: output });
                  else if (id === "time" && k === 1)
                    update({ action: 0, input: String(Date.now()) });
                  else update({ action: k });
                }}
              >
                {action === k && (
                  <Play fill="currentColor" className="size-3" />
                )}
                {name}
              </Button>
            ))}
            {t.param && (
              <label className="param">
                {t.param}
                <input
                  value={param}
                  onChange={(e) => update({ param: e.target.value })}
                />
              </label>
            )}
            <i />
            {isFormat ? (
              <label>
                缩进
                <select
                  value={indent}
                  onChange={(e) => spaces(+e.target.value)}
                >
                  <option value={2}>2 空格</option>
                  <option value={4}>4 空格</option>
                </select>
              </label>
            ) : (
              <small>{caption[id]}</small>
            )}
          </div>
          <div className="panels">
            {pane(
              "input",
              "输入",
              upload ? null : (
                <>
                  <IconButton
                    icon={ClipboardPaste}
                    label="粘贴"
                    onClick={async () => {
                      try {
                        update({ input: await navigator.clipboard.readText() });
                      } catch {
                        notify("请使用键盘快捷键粘贴");
                      }
                    }}
                  />
                  <IconButton
                    icon={Copy}
                    label="复制输入"
                    onClick={() => copy(input)}
                  />
                </>
              ),
              upload ? (
                <div className="drop">
                  <input
                    hidden
                    ref={picker}
                    type="file"
                    accept={
                      image ? "image/png,image/jpeg,image/webp" : undefined
                    }
                    onChange={(e) => {
                      update({ file: e.target.files?.[0] });
                      e.target.value = "";
                    }}
                  />
                  {preview ? <img src={preview} /> : <FileUp size={36} />}
                  <span>{file?.name}</span>
                  <Button
                    variant="outline"
                    onClick={() => picker.current?.click()}
                  >
                    {file ? "重新选择" : "选择文件"}
                  </Button>
                  {image && <small>PNG / JPEG / WebP</small>}
                </div>
              ) : (
                <Editor
                  key={id}
                  value={input}
                  lang={lang(false)}
                  dark={dark}
                  change={(input) => update({ input })}
                />
              ),
              upload ? (file ? size(file.size) : "") : input.length + " 字符",
            )}
            {pane(
              "output",
              "输出",
              output && (
                <>
                  {!picture && !upload && (
                    <IconButton
                      icon={ArrowLeft}
                      label="替换输入"
                      onClick={() => update({ input: output })}
                    />
                  )}
                  <IconButton icon={Download} label="保存结果" onClick={save} />
                  {!picture && (
                    <IconButton
                      icon={Copy}
                      label="复制输出"
                      onClick={() => copy(output)}
                    />
                  )}
                </>
              ),
              error ? (
                <div className="error">
                  <AlertCircle />
                  {error}
                </div>
              ) : picture && output ? (
                <div className="drop">
                  <img src={output} />
                  <Button onClick={save}>
                    <Download />
                    保存图片
                  </Button>
                </div>
              ) : id === "img64" ? (
                <textarea readOnly value={output} />
              ) : (
                <div className="result">
                  {id === "color" && output && (
                    <div
                      className="swatch"
                      style={{ background: output.split("\n")[0] }}
                    />
                  )}
                  <Editor value={output} lang={lang(true)} dark={dark} />
                </div>
              ),
              picture && output
                ? size(Math.floor((output.split(",")[1] || "").length * 0.75))
                : output.length + " 字符",
            )}
          </div>
        </div>
        <footer>
          {busy ? (
            <>
              <LoaderCircle className="animate-spin" />
              处理中
            </>
          ) : error ? (
            <>
              <AlertCircle />
              请检查输入
            </>
          ) : output ? (
            <>
              <CheckCircle2 className="success" />
              {id === "json" ? "JSON 格式正确" : "处理完成"}
            </>
          ) : (
            "等待输入"
          )}
          <i />
          {!upload && (
            <>
              {input.split("\n").length} 行<span className="sep" />
              UTF-8
              <span className="sep" />
            </>
          )}
          {mac ? <Command /> : "Ctrl + "}Enter 运行
        </footer>
      </main>
      {notice && (
        <div className="toast">
          <Check />
          {notice}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
