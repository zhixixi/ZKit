import {
  Braces,
  Database,
  CodeXml,
  FileText,
  Globe,
  Palette,
  Binary,
  Link2,
  Languages,
  Tags,
  KeyRound,
  Clock3,
  CalendarDays,
  Timer,
  Fingerprint,
  Dices,
  QrCode,
  Table2,
  CaseSensitive,
  Regex,
  Waypoints,
  Hash,
  SwatchBook,
  ShieldCheck,
  FileCheck2,
  ArrowRightLeft,
  Images,
  FileImage,
  ScanLine,
  type LucideIcon,
} from "lucide-react";
export type Tool = {
  id: string;
  name: string;
  icon: LucideIcon;
  sample: string;
  actions: string[];
  param?: string;
  initial?: string;
};
function tool(
  id: string,
  name: string,
  icon: LucideIcon,
  sample: string,
  actions = "格式化",
  param?: string,
  initial?: string,
): Tool {
  return {
    id,
    name,
    icon,
    sample,
    actions: actions.split("|"),
    param,
    initial,
  };
}
const sample =
  '{"name":"ZKit","version":"0.1.0",\n"platforms":["macOS","Windows"],\n"settings":{"theme":"light","language":"zh-CN","offline":true},\n"tools":[{"id":1,"name":"JSON"},\n{"id":2,"name":"Base64"}]}';
const hello = "你好，ZKit!";
const url = "https://example.com/search?q=开发工具";
export const groups: { name: string; tools: Tool[] }[] = [
  {
    name: "格式化",
    tools: [
      tool("json", "JSON 格式化", Braces, sample, "格式化|压缩|校验"),
      tool(
        "sql",
        "SQL 格式化",
        Database,
        "select id,name from users where active = 1 order by name limit 20",
      ),
      tool(
        "xml",
        "XML 格式化",
        CodeXml,
        '<tools><tool id="1">ZKit</tool><tool id="2">XML</tool></tools>',
      ),
      tool(
        "yaml",
        "YAML 格式化",
        FileText,
        "name: ZKit\nplatforms: [macOS, Windows]",
      ),
      tool(
        "html",
        "HTML 格式化",
        Globe,
        "<main><h1>ZKit</h1><p>Welcome</p></main>",
      ),
      tool("css", "CSS 格式化", Palette, "body{margin:0;color:#2563eb}"),
    ],
  },
  {
    name: "编解码",
    tools: [
      tool("base64", "Base64", Binary, hello, "编码|解码"),
      tool("url", "URL 编解码", Link2, url, "编码|解码"),
      tool("unicode", "Unicode", Languages, hello + " 🚀", "编码|解码"),
      tool("entity", "HTML 实体", Tags, "<h1>Tom & Jerry</h1>", "编码|解码"),
      tool(
        "jwt",
        "JWT 解析",
        KeyRound,
        "eyJhbGciOiJub25lIn0.eyJuYW1lIjoiWktpdCJ9.",
        "解析",
      ),
    ],
  },
  {
    name: "时间工具",
    tools: [
      tool("time", "时间戳转换", Clock3, "1735689600", "转换|当前时间"),
      tool(
        "date",
        "日期计算",
        CalendarDays,
        "2026-01-01",
        "加减天数|相差天数",
        "天数或目标日期",
        "30",
      ),
      tool("cron", "Cron 表达式", Timer, "0 9 * * 1-5", "下次执行"),
    ],
  },
  {
    name: "生成工具",
    tools: [
      tool("uuid", "UUID", Fingerprint, "5", "生成"),
      tool("random", "随机字符串", Dices, "24", "生成"),
      tool("qr", "二维码", QrCode, url, "生成"),
      tool("mock", "模拟数据", Table2, "3", "生成"),
    ],
  },
  {
    name: "文本工具",
    tools: [
      tool(
        "case",
        "大小写转换",
        CaseSensitive,
        "Hello ZKit World",
        "大写|小写|驼峰|下划线",
      ),
    ],
  },
  {
    name: "开发工具",
    tools: [
      tool(
        "regex",
        "正则测试",
        Regex,
        "Port 1420, HTTP 200",
        "匹配",
        "表达式",
        "\\d+",
      ),
      tool(
        "path",
        "JSONPath",
        Waypoints,
        sample,
        "查询",
        "路径",
        "$.tools[*].name",
      ),
      tool("radix", "进制转换", Hash, "255", "转换", "输入进制", "10"),
      tool("color", "颜色转换", SwatchBook, "#2461ed", "转换"),
    ],
  },
  {
    name: "摘要计算",
    tools: [
      ...["MD5", "SHA-256", "SHA-512"].map((name) =>
        tool(name.toLowerCase(), name, ShieldCheck, "ZKit", "计算"),
      ),
      tool("file", "文件校验", FileCheck2, "", "计算", "预期摘要（可选）", ""),
    ],
  },
  {
    name: "数据转换",
    tools: [
      tool(
        "jy",
        "JSON ↔ YAML",
        ArrowRightLeft,
        sample,
        "JSON → YAML|YAML → JSON",
      ),
      tool(
        "jc",
        "JSON ↔ CSV",
        ArrowRightLeft,
        '[{"id":1,"name":"Ava"},{"id":2,"name":"Leo"}]',
        "JSON → CSV|CSV → JSON",
      ),
    ],
  },
  {
    name: "图片工具",
    tools: [
      tool("compress", "图片压缩", Images, "", "压缩", "质量 1–100", "80"),
      tool("image", "图片格式转换", FileImage, "", "PNG|JPEG|WebP"),
      tool("img64", "图片转 Base64", ScanLine, "", "转换"),
    ],
  },
];
export const tools = groups.flatMap((g) =>
  g.tools.map((t) => ({ ...t, group: g.name })),
);
