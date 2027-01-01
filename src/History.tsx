import { Button } from "./components/ui/button";
import { Copy, Trash2 } from "lucide-react";
export type Entry = { value: string; time: number; image?: string };
export function History({
  items,
  clear,
  copy,
  qr = false,
  restore,
}: {
  items: Entry[];
  clear: () => void;
  copy: (s: string) => void;
  qr?: boolean;
  restore?: (s: string) => void;
}) {
  return (
    <div className="history">
      <div className="historyHeading">
        <strong>最近 {qr ? 10 : 5} 次</strong>
        <small>本次会话</small>
        <i />
        <Button
          size="sm"
          variant="ghost"
          disabled={!items.length}
          onClick={() => {
            clear();
          }}
        >
          <Trash2 />
          清空记录
        </Button>
      </div>
      {!items.length && <p>暂无记录</p>}
      {items.map((item, index) => (
        <div className="historyRow" key={item.time + "-" + index}>
          {item.image && (
            <button
              title="重新载入二维码"
              onClick={() => restore?.(item.value)}
            >
              <img src={item.image} alt="历史二维码" />
            </button>
          )}
          <div className="historyText">
            <code>{item.value}</code>
            <time dateTime={new Date(item.time).toISOString()}>
              {new Date(item.time).toLocaleString("zh-CN", { hour12: false })}
            </time>
          </div>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="复制记录"
            onClick={() => copy(item.value)}
          >
            <Copy />
          </Button>
        </div>
      ))}
    </div>
  );
}
