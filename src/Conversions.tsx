import { colord } from "colord";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Pipette, Copy } from "lucide-react";
import { Button } from "./components/ui/button";
const swatches = [
  "#ffffff",
  "#cbd5e1",
  "#64748b",
  "#111827",
  "#000000",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#facc15",
  "#84cc16",
  "#22c55e",
  "#059669",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#2461ed",
  "#4f46e5",
  "#8b5cf6",
  "#d946ef",
  "#ec4899",
];
type Inputs = { input: string; change: (s: string) => void };
export function ColorInput({
  input,
  change,
  notify,
}: Inputs & { notify: (s: string) => void }) {
  const c = colord(input);
  const color = c.isValid() ? c.toHex().slice(0, 7) : "#ffffff";
  async function pick() {
    try {
      if (isTauri() && navigator.platform.includes("Mac")) {
        const result = await invoke<string | null>("pick_screen_color");
        if (result) change(result);
        return;
      }
      const Picker = (
        window as unknown as {
          EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> };
        }
      ).EyeDropper;
      if (!Picker) {
        notify("请点击色盘使用系统取色器");
        return;
      }
      change((await new Picker().open()).sRGBHex);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        notify("屏幕取色失败，请使用色盘");
    }
  }
  return (
    <div className="convertInput">
      <div className="pickerTools">
        <label className="pickColor">
          <input
            type="color"
            aria-label="色盘取色"
            value={color}
            onChange={(e) => change(e.target.value)}
          />
          <span>色盘取色</span>
        </label>
        <Button variant="outline" onClick={pick}>
          <Pipette />
          吸色笔
        </Button>
      </div>
      <label>
        颜色值
        <input
          className="convertText"
          value={input}
          onChange={(e) => change(e.target.value)}
          placeholder="HEX、RGB 或 HSL"
        />
      </label>
      <b>常用颜色</b>
      <div className="swatches">
        {swatches.map((v) => (
          <button
            key={v}
            aria-label={v}
            title={v}
            aria-pressed={color.toLowerCase() === v}
            style={{ background: v }}
            onClick={() => change(v)}
          />
        ))}
      </div>
    </div>
  );
}
export function RadixInput({
  input,
  change,
  base,
  setBase,
}: Inputs & { base: string; setBase: (s: string) => void }) {
  return (
    <div className="convertInput">
      <label>
        输入进制
        <select value={base} onChange={(e) => setBase(e.target.value)}>
          <option value="2">二进制 · BIN</option>
          <option value="8">八进制 · OCT</option>
          <option value="10">十进制 · DEC</option>
          <option value="16">十六进制 · HEX</option>
        </select>
      </label>
      <label>
        整数
        <textarea
          className="convertText"
          value={input}
          spellCheck={false}
          placeholder={"输入 " + base + " 进制整数"}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      <small>支持负数与大整数，无需进制前缀。</small>
    </div>
  );
}
export function ConversionOutput({
  output,
  color,
  copy,
}: {
  output: string;
  color: boolean;
  copy: (s: string) => void;
}) {
  const labels = color
    ? ["HEX", "RGB", "HSL"]
    : ["二进制 · BIN", "八进制 · OCT", "十进制 · DEC", "十六进制 · HEX"];
  return (
    <div className="convertOutput">
      {color && output && (
        <div className="swatch" style={{ background: output.split("\n")[0] }} />
      )}
      {output &&
        output.split("\n").map((line, i) => {
          const value = color ? line : line.replace(/^\d+ 进制\s+/, "");
          return (
            <div className="valueRow" key={i}>
              <div>
                <small>{labels[i]}</small>
                <code>{value}</code>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={"复制" + labels[i]}
                onClick={() => copy(value)}
              >
                <Copy />
              </Button>
            </div>
          );
        })}
    </div>
  );
}
