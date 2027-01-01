import { generateForTool } from "./random";
import { format } from "sql-formatter";
import xml from "xml-formatter";
import YAML from "yaml";
import { nextRuns } from "./cron";
import QR from "qrcode";
import Papa from "papaparse";
import { colord } from "colord";
import {
  md5,
  sha256,
  sha512,
  createMD5,
  createSHA256,
  createSHA512,
} from "hash-wasm";
export type Task = {
  id: string;
  input: string;
  action: number;
  param: string;
  indent: number;
  file?: File;
};
const fail = (message: string): never => {
  throw new Error(message);
};
export function count(s: string, max = 1000) {
  const n = Number(s);
  return Number.isInteger(n) && n > 0 && n <= max
    ? n
    : fail("请输入 1 到 " + max + " 之间的整数");
}
function unbase(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder("utf-8", { fatal: true }).decode(
    Uint8Array.from(bin, (c) => c.charCodeAt(0)),
  );
}
function day(s: string) {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(s) ||
    isNaN(Date.parse(s)) ||
    new Date(s).toISOString().slice(0, 10) !== s
  )
    fail("日期格式为 YYYY-MM-DD");
  return Date.parse(s);
}
async function checkFile(file: File | undefined, p: string) {
  if (!file) return fail("请选择文件");
  const hashes = await Promise.all([
    createMD5(),
    createSHA256(),
    createSHA512(),
  ]);
  hashes.forEach((h) => h.init());
  for (let i = 0; i < file.size; i += 1048576) {
    const chunk = new Uint8Array(
      await file.slice(i, i + 1048576).arrayBuffer(),
    );
    hashes.forEach((h) => h.update(chunk));
  }
  const values = hashes.map((h) => h.digest("hex"));
  const result = p.trim()
    ? (values.includes(p.trim().toLowerCase()) ? "校验通过" : "校验不匹配") +
      "\n\n"
    : "";
  return (
    result +
    values
      .map((v, i) => ["MD5", "SHA-256", "SHA-512"][i] + "\n" + v)
      .join("\n\n")
  );
}
export async function run({
  id,
  input: s,
  action: a,
  param: p,
  indent: n,
  file,
}: Task): Promise<string> {
  const pretty = (v: unknown) => JSON.stringify(v, null, n);
  const t = s.trim();
  switch (id) {
    case "json": {
      // Use token formatting to preserve integers beyond Number.MAX_SAFE_INTEGER.
      JSON.parse(s);
      if (a === 2) return "JSON 格式正确";
      const { format, compress } = await import("./json");
      return a ? compress(s) : format(s, n);
    }
    case "sql":
      return format(s, { tabWidth: n, keywordCase: "upper" });
    case "xml":
      return xml(s, {
        indentation: " ".repeat(n),
        lineSeparator: "\n",
        collapseContent: true,
        throwOnFailure: true,
      });
    case "base64":
      return a
        ? unbase(s)
        : btoa(
            Array.from(new TextEncoder().encode(s), (c) =>
              String.fromCharCode(c),
            ).join(""),
          );
    case "url":
      return a ? decodeURIComponent(s) : encodeURIComponent(s);
    case "unicode":
      return a
        ? s.replace(/\\u([a-f\d]{4})/gi, (_, v) =>
            String.fromCharCode(parseInt(v, 16)),
          )
        : s
            .split("")
            .map((c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
            .join("");
    case "jwt": {
      const parts = t.split(".");
      if (parts.length !== 3) fail("JWT 应有三段");
      return pretty({
        header: JSON.parse(unbase(parts[0])),
        payload: JSON.parse(unbase(parts[1])),
        signature: parts[2],
      });
    }
    case "time": {
      const ms = a
        ? Date.now()
        : /^-?\d+$/.test(t)
          ? Number(t) * (t.replace("-", "").length <= 10 ? 1000 : 1)
          : Date.parse(t.replace(" ", "T"));
      const d = new Date(ms);
      if (isNaN(d.getTime())) fail("请输入秒、毫秒时间戳或 ISO 日期");
      return (
        "本地时间  " +
        d.toLocaleString() +
        "\nUTC       " +
        d.toISOString() +
        "\n秒        " +
        Math.floor(ms / 1000) +
        "\n毫秒      " +
        ms
      );
    }
    case "date": {
      const start = day(t);
      if (a) return (day(p) - start) / 86400000 + " 天";
      if (!/^-?\d+$/.test(p)) fail("请输入整数天数");
      return new Date(start + Number(p) * 86400000).toISOString().slice(0, 10);
    }
    case "cron":
      return nextRuns(t).join("\n") || "没有未来的执行时间";
    case "uuid":
      return Array.from({ length: count(t) }, () => crypto.randomUUID()).join(
        "\n",
      );
    case "password":
      return generateForTool(id, t, p);
    case "qr":
      return QR.toDataURL(s, { width: 512, margin: 3 });
    case "case": {
      if (a < 2) return a ? s.toLowerCase() : s.toUpperCase();
      const words = s
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .toLowerCase()
        .split(/[\s_-]+/)
        .filter(Boolean);
      return a === 2
        ? words
            .map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w))
            .join("")
        : words.join("_");
    }
    case "radix": {
      const r = Number(p);
      if (
        ![2, 8, 10, 16].includes(r) ||
        !/^[-+]?[0-9a-f]+$/i.test(t) ||
        [...t.replace(/^[-+]/, "")].some((c) => parseInt(c, 16) >= r)
      )
        fail("请输入有效的 " + r + " 进制整数");
      const v =
        BigInt(
          ({ 2: "0b", 8: "0o", 10: "", 16: "0x" }[r] ?? "") +
            t.replace(/^[-+]/, ""),
        ) * (t.startsWith("-") ? -1n : 1n);
      return [2, 8, 10, 16]
        .map((b) => b + " 进制    " + v.toString(b).toUpperCase())
        .join("\n");
    }
    case "color": {
      const c = colord(t);
      if (!c.isValid()) fail("请输入 HEX、RGB 或 HSL 颜色");
      return [c.toHex(), c.toRgbString(), c.toHslString()].join("\n");
    }
    case "md5":
      return md5(s);
    case "sha-256":
      return sha256(s);
    case "sha-512":
      return sha512(s);
    case "file":
      return checkFile(file, p);
    case "jy":
      return a
        ? pretty(YAML.parse(s))
        : YAML.stringify(JSON.parse(s), { indent: n });
    case "jc": {
      if (!a) {
        const rows = JSON.parse(s);
        if (
          !Array.isArray(rows) ||
          !rows.length ||
          rows.some(
            (r) =>
              !r ||
              typeof r !== "object" ||
              Array.isArray(r) ||
              Object.values(r).some((v) => v && typeof v === "object"),
          )
        )
          fail("请输入扁平对象数组");
        return Papa.unparse(rows, {
          columns: [
            ...new Set((rows as object[]).flatMap((r) => Object.keys(r))),
          ],
          escapeFormulae: true,
        });
      }
      const csv = Papa.parse(s, {
        header: true,
        skipEmptyLines: true,
        delimiter: ",",
      });
      if (csv.errors.length) fail(csv.errors[0].message);
      return pretty(csv.data);
    }
    default:
      return fail("未知工具");
  }
}
