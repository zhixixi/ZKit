import { alphabets } from "./random";
import { Button } from "./components/ui/button";
export function Generator({
  input,
  param,
  change,
}: {
  input: string;
  param: string;
  change: (p: { input?: string; param?: string }) => void;
}) {
  const max = 128;
  const min = 4;
  return (
    <div className="generator">
      <div className="lengthTitle">
        <b>长度</b>
        <i />
        <input
          aria-label="长度数值"
          type="number"
          min={min}
          max={max}
          value={input}
          onChange={(e) => change({ input: e.target.value })}
        />{" "}
        位
      </div>
      <input
        type="range"
        aria-label="长度"
        min={min}
        max={max}
        value={Number(input) || min}
        onChange={(e) => change({ input: e.target.value })}
      />
      <div className="presets">
        {[8, 12, 16, 24, 32, 64].map((v) => (
          <Button
            key={v}
            size="sm"
            variant={Number(input) === v ? "default" : "outline"}
            onClick={() => change({ input: String(v) })}
          >
            {v}
          </Button>
        ))}
      </div>
      <b>字符类型</b>
      {alphabets.map(({ key, label, sample }) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={param.includes(key)}
            onChange={(e) => {
              const next = e.target.checked
                ? param + key
                : param.replace(key, "");
              change({
                param: next,
                input:
                  input && Number(input) < next.length
                    ? String(next.length)
                    : input,
              });
            }}
          />
          {label}
          <i />
          <code>{sample}</code>
        </label>
      ))}
      <small>仅使用勾选的类型，每种至少出现一次。</small>
    </div>
  );
}
