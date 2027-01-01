import { useRef, useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { Button } from "./components/ui/button";
import { version } from "../package.json";
export function UpdateButton() {
  const ref = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [available, setAvailable] = useState<Update | null>(null);
  const [installed, setInstalled] = useState(false);
  async function inspect() {
    ref.current?.showModal();
    if (installed) return;
    if (!isTauri()) {
      setMessage("请在桌面应用内检查更新。");
      return;
    }
    setBusy(true);
    setMessage("正在检查 GitHub Releases…");
    try {
      const next = await check({ timeout: 20000 });
      setAvailable(next);
      setMessage(
        next
          ? "发现新版本 v" +
              next.version +
              "。安装后将重启，请先保存工作，密码和二维码记录也会清空。"
          : "已是最新版本。",
      );
    } catch {
      setMessage("无法获取更新信息。请检查网络，或稍后重试。");
    } finally {
      setBusy(false);
    }
  }
  async function install() {
    setBusy(true);
    try {
      if (!installed && available) {
        setMessage("正在下载并验证签名…");
        await available.downloadAndInstall();
        setInstalled(true);
      }
      setMessage("已安装，请重新启动应用。");
      await relaunch();
    } catch {
      setMessage(
        "未能完成更新或重启，请检查网络和应用目录写入权限，重新打开应用后核对版本。",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button onClick={inspect} className="hover:underline">
        检查更新
      </button>
      <dialog
        ref={ref}
        className="updates"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => {
          void available?.close();
          setAvailable(null);
        }}
      >
        <strong>ZKit · 当前版本 v{version}</strong>
        <p>{message}</p>
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => ref.current?.close()}
          >
            关闭
          </Button>
          {(available || installed) && (
            <Button disabled={busy} onClick={install}>
              {installed ? "重启" : "安装并重启"}
            </Button>
          )}
        </div>
      </dialog>
    </>
  );
}
