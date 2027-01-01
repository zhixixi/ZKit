import QR from "qrcode";
import { isTauri, invoke } from "@tauri-apps/api/core";
import type { Task } from "./engine";
export const images = ["image", "compress", "img64"];
export function dataURL(file: Blob) {
  return new Promise<string>((ok, fail) => {
    const reader = new FileReader();
    reader.onload = () => ok(String(reader.result));
    reader.onerror = () => fail(new Error("文件读取失败"));
    reader.readAsDataURL(file);
  });
}
async function picture({ file, id, action, param }: Task) {
  if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type))
    throw Error("请选择 PNG、JPEG 或 WebP 图片");
  const original = await dataURL(file);
  if (id === "img64") return original;
  const img = new Image();
  img.src = original;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("图片尺寸太大");
  const compress = id === "compress";
  const format = compress
    ? file.type === "image/jpeg"
      ? "jpeg"
      : "webp"
    : ["png", "jpeg", "webp"][action];
  const quality = compress ? Number(param) : 95;
  if (!(quality >= 1 && quality <= 100)) throw Error("质量范围为 1–100");
  if (format === "jpeg") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  const result = canvas.toDataURL("image/" + format, quality / 100);
  if (!result.startsWith("data:image/" + format))
    throw Error("当前系统不支持导出该格式，请更换格式");
  return compress && result.length >= original.length ? original : result;
}
export function execute(task: Task, signal: AbortSignal): Promise<string> {
  if (task.id === "qr")
    return QR.toDataURL(task.input, { width: 512, margin: 3 });
  if (images.includes(task.id)) return picture(task);
  if (task.id === "uuid" && isTauri()) {
    const count = Number(task.input);
    if (!Number.isInteger(count) || count < 1 || count > 1000)
      return Promise.reject(Error("请输入 1 到 1000 之间的整数"));
    return invoke("generate_ids", { count });
  }
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });
    const stop = () => {
      clearTimeout(timer);
      worker.terminate();
    };
    const timer = setTimeout(
      () => {
        stop();
        reject(Error("处理超时，请检查表达式或缩小输入"));
      },
      task.id === "file" ? 300000 : 12000,
    );
    signal.addEventListener(
      "abort",
      () => {
        stop();
        reject(Error("已取消"));
      },
      { once: true },
    );
    worker.onmessage = ({ data }) => {
      stop();
      data.error ? reject(Error(data.error)) : resolve(data.value);
    };
    worker.onerror = (e) => {
      stop();
      reject(Error(e.message || "处理失败"));
    };
    worker.postMessage(task);
  });
}
