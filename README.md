# ZKit

Windows 和 macOS 上的离线开发者工具箱。按 ⌘ K 或 Ctrl K 搜索，回车打开第一个匹配项。输入后自动处理，⌘ Enter 或 Ctrl Enter 可重新生成。点右上角星标收藏当前工具，点左上角星标筛选收藏。

![JSON 工作区](docs/preview.png)

## 32 个工具

| 分类 | 工具 |
| --- | --- |
| 格式化 | JSON（含压缩和校验）、SQL、XML、YAML、HTML、CSS |
| 编解码 | Base64、URL、Unicode、HTML 实体、JWT 解析 |
| 时间 | 时间戳转换、日期计算、Cron 下十次执行时间 |
| 生成 | UUID v4、随机字符串、二维码、模拟数据 |
| 文本 | 大小写转换 |
| 开发 | 正则测试、JSONPath、进制转换、颜色转换 |
| 摘要 | MD5、SHA-256、SHA-512、文件校验 |
| 数据 | JSON ↔ YAML、JSON ↔ CSV |
| 图片 | 图片压缩、格式转换、图片转 Base64 |

工具在本机处理数据。工具间切换会保留当前会话输入，重启后只保留收藏与主题。JWT 仅解码，不验证签名。JSONPath 禁用脚本表达式。CSV 使用首行表头，导出会转义可能被表格软件当成公式的内容。图片处理适用于静态 PNG、JPEG、WebP，重新编码可能丢失元数据和透明度。WebP 编码取决于系统 WebView。

## 开发

安装 Node.js 24、稳定版 Rust 和 [Tauri 2 系统依赖](https://v2.tauri.app/start/prerequisites/)。Windows 使用 MSVC、WebView2 和 C++ 构建工具，macOS 使用 Xcode Command Line Tools。

```sh
npm ci
npm test
npm run tauri dev
```

单独调试前端用 `npm run dev`。安装 Chrome 后在另一个终端运行 `node tests/smoke.mjs` 可逐项检查工具。

## 打包

- macOS 上运行 `npm run tauri build -- --bundles app`。
- Windows 上运行 `npm run tauri build -- --bundles nsis`。
- 安装包位于 `src-tauri/target/release/bundle/`。本地开发构建不含分发证书。

React、shadcn/ui、Tailwind CSS 和 CodeMirror 构成工作区。工具注册表在 `src/catalog.ts`，文本与文件任务由 Web Worker 调用 `src/engine.ts`，图片在本地 Canvas 处理。Rust 提供桌面窗口、UUID 和原生文件保存。

